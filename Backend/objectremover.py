"""
Object Removal Pipeline
=======================
Specify an object in plain text → auto-segment → cleanly remove (inpaint).

Requirements (install once):
    pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118
    pip install diffusers transformers accelerate pillow opencv-python numpy
    pip install groundingdino-py
    pip install segment-anything

Usage:
    python object_removal.py \
        --image path/to/image.jpg \
        --object "sheep on the left" \
        --output result.png

    # Or use the API in your own code:
    from object_removal import remove_object
    result = remove_object("sheep.jpg", "the large sheep in front")
    result.save("cleaned.png")
"""

import argparse
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter

# ─────────────────────────────────────────────────────────────────────────────
# Lazy imports (downloaded on first use)
# ─────────────────────────────────────────────────────────────────────────────
def _load_grounded_sam():
    """Load Grounding DINO + SAM for text-guided segmentation."""
    import torch
    from groundingdino.util.inference import load_model, predict
    from segment_anything import sam_model_registry, SamPredictor
    import urllib.request, os

    device = "cuda" if torch.cuda.is_available() else "cpu"

    # ── Grounding DINO ──────────────────────────────────────────────────────
    gdino_cfg  = "groundingdino/config/GroundingDINO_SwinT_OGC.py"
    gdino_ckpt = "weights/groundingdino_swint_ogc.pth"
    os.makedirs("weights", exist_ok=True)
    if not Path(gdino_ckpt).exists():
        print("Downloading Grounding DINO weights…")
        urllib.request.urlretrieve(
            "https://github.com/IDEA-Research/GroundingDINO/releases/download/"
            "v0.1.0-alpha/groundingdino_swint_ogc.pth",
            gdino_ckpt,
        )
    gdino = load_model(gdino_cfg, gdino_ckpt, device=device)

    # ── SAM (ViT-H) ─────────────────────────────────────────────────────────
    sam_ckpt = "weights/sam_vit_h_4b8939.pth"
    if not Path(sam_ckpt).exists():
        print("Downloading SAM ViT-H weights (~2.4 GB)…")
        urllib.request.urlretrieve(
            "https://dl.fbaipublicfiles.com/segment_anything/sam_vit_h_4b8939.pth",
            sam_ckpt,
        )
    sam = sam_model_registry["vit_h"](checkpoint=sam_ckpt)
    sam.to(device)
    predictor = SamPredictor(sam)

    return gdino, predictor, device


def _load_inpainter():
    """Load Stable Diffusion Inpainting (runwayml SD-1.5-inpainting)."""
    import torch
    from diffusers import StableDiffusionInpaintPipeline

    device = "cuda" if torch.cuda.is_available() else "cpu"
    dtype  = torch.float16 if device == "cuda" else torch.float32

    print("Loading inpainting model (first run downloads ~4 GB)…")
    pipe = StableDiffusionInpaintPipeline.from_pretrained(
        "runwayml/stable-diffusion-inpainting",
        torch_dtype=dtype,
        safety_checker=None,
    ).to(device)
    pipe.enable_attention_slicing()
    return pipe


# ─────────────────────────────────────────────────────────────────────────────
# Step 1 – Text-guided segmentation
# ─────────────────────────────────────────────────────────────────────────────
def segment_object(image_pil: Image.Image, text_prompt: str) -> np.ndarray:
    """
    Returns a binary mask (H×W uint8, 0/255) for the object described by
    text_prompt inside image_pil.
    """
    import torch
    from groundingdino.util.inference import predict
    from groundingdino.util import box_ops
    import torchvision.transforms.functional as TF

    gdino, predictor, device = _load_grounded_sam()

    # Grounding DINO expects a specific transform
    transform = __import__(
        "groundingdino.datasets.transforms", fromlist=["Compose"]
    )
    from groundingdino.datasets import transforms as T
    img_transform = T.Compose([
        T.RandomResize([800], max_size=1333),
        T.ToTensor(),
        T.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
    ])

    img_np  = np.array(image_pil.convert("RGB"))
    img_tensor, _ = img_transform(image_pil.convert("RGB"), None)

    with torch.no_grad():
        boxes, logits, phrases = predict(
            model=gdino,
            image=img_tensor,
            caption=text_prompt,
            box_threshold=0.30,
            text_threshold=0.25,
            device=device,
        )

    if len(boxes) == 0:
        raise ValueError(
            f"No object matching '{text_prompt}' found. "
            "Try a different description or lower box_threshold."
        )

    # Pick highest-confidence box
    best = logits.argmax().item()
    h, w = img_np.shape[:2]
    box  = boxes[best].unsqueeze(0)          # cx,cy,w,h  normalised [0,1]
    box  = box_ops.box_cxcywh_to_xyxy(box)
    box  = (box * torch.tensor([w, h, w, h])).int().cpu().numpy()[0]

    # SAM refines the box into a pixel mask
    predictor.set_image(img_np)
    masks, scores, _ = predictor.predict(
        box=box.astype(float),
        multimask_output=True,
    )
    best_mask = masks[scores.argmax()]       # H×W bool

    return (best_mask.astype(np.uint8) * 255)


# ─────────────────────────────────────────────────────────────────────────────
# Step 2 – Mask refinement helpers
# ─────────────────────────────────────────────────────────────────────────────
def dilate_mask(mask_np: np.ndarray, px: int = 15) -> np.ndarray:
    """Expand mask slightly so the inpainter covers object edges."""
    import cv2
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (px * 2 + 1,) * 2)
    return cv2.dilate(mask_np, kernel, iterations=1)


def feather_mask(mask_np: np.ndarray, radius: int = 8) -> Image.Image:
    """Gaussian-feather a hard mask for smoother blending."""
    pil = Image.fromarray(mask_np)
    return pil.filter(ImageFilter.GaussianBlur(radius))


# ─────────────────────────────────────────────────────────────────────────────
# Step 3 – Inpainting
# ─────────────────────────────────────────────────────────────────────────────
def inpaint(
    image_pil:   Image.Image,
    mask_pil:    Image.Image,
    prompt:      str  = "clean background, same lighting, photorealistic",
    neg_prompt:  str  = "object, artifact, distortion, blur",
    steps:       int  = 50,
    guidance:    float = 8.5,
    strength:    float = 0.99,
    seed:        int  = 42,
) -> Image.Image:
    """Run SD-inpainting; returns result at original resolution."""
    import torch

    pipe = _load_inpainter()
    gen  = torch.Generator(pipe.device).manual_seed(seed)

    # SD inpainting works at 512×512 internally; resize in/out
    orig_size = image_pil.size          # (W, H)
    img_in    = image_pil.resize((512, 512), Image.LANCZOS)
    msk_in    = mask_pil .resize((512, 512), Image.NEAREST)

    with torch.inference_mode():
        out = pipe(
            prompt=prompt,
            negative_prompt=neg_prompt,
            image=img_in,
            mask_image=msk_in,
            num_inference_steps=steps,
            guidance_scale=guidance,
            strength=strength,
            generator=gen,
        ).images[0]

    return out.resize(orig_size, Image.LANCZOS)


# ─────────────────────────────────────────────────────────────────────────────
# Public API
# ─────────────────────────────────────────────────────────────────────────────
def remove_object(
    image_path:       str,
    object_description: str,
    output_path:      str  = None,
    dilation_px:      int  = 15,
    inpaint_steps:    int  = 50,
    save_mask:        bool = False,
) -> Image.Image:
    """
    Remove the described object from the image.

    Parameters
    ----------
    image_path          : path to input image
    object_description  : plain-English description, e.g. "the red sheep"
    output_path         : where to save the result (optional)
    dilation_px         : how many pixels to expand the mask
    inpaint_steps       : SD diffusion steps (more = better quality, slower)
    save_mask           : also save <output_path>_mask.png

    Returns
    -------
    PIL.Image of the cleaned-up photo
    """
    print(f"[1/4] Loading image: {image_path}")
    image = Image.open(image_path).convert("RGB")

    print(f"[2/4] Segmenting '{object_description}'…")
    mask_np = segment_object(image, object_description)

    print("[3/4] Refining mask…")
    mask_np = dilate_mask(mask_np, px=dilation_px)
    mask_pil = feather_mask(mask_np)

    if save_mask and output_path:
        mask_out = Path(output_path).with_stem(Path(output_path).stem + "_mask")
        mask_pil.save(mask_out)
        print(f"      Mask saved → {mask_out}")

    print("[4/4] Inpainting (removing object)…")
    result = inpaint(image, mask_pil, steps=inpaint_steps)

    if output_path:
        result.save(output_path)
        print(f"\n✅  Done! Saved → {output_path}")

    return result


# ─────────────────────────────────────────────────────────────────────────────
# CLI
# ─────────────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Remove any named object from a photo."
    )
    parser.add_argument("--image",  required=True, help="Input image path")
    parser.add_argument("--object", required=True, help="Object to remove (text)")
    parser.add_argument("--output", default="result.png", help="Output path")
    parser.add_argument("--dilation", type=int, default=15,
                        help="Mask dilation in pixels (default 15)")
    parser.add_argument("--steps", type=int, default=50,
                        help="Inpainting diffusion steps (default 50)")
    parser.add_argument("--save-mask", action="store_true",
                        help="Also save the generated mask")
    args = parser.parse_args()

    remove_object(
        image_path=args.image,
        object_description=args.object,
        output_path=args.output,
        dilation_px=args.dilation,
        inpaint_steps=args.steps,
        save_mask=args.save_mask,
    )
