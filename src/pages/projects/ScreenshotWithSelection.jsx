import { useRef, useState, forwardRef, useImperativeHandle } from "react";
import html2canvas from "html2canvas";

const ScreenshotWithHighlight = forwardRef(({ children, rotateEnabled, highlightMode, setAttachmentsFiles ,selection, setSelection}, ref) => {
  const containerRef = useRef(null);

  const [isSelecting, setIsSelecting] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  const [highlights, setHighlights] = useState([]);
  const [currentHighlight, setCurrentHighlight] = useState(null);

  // -------------------------
  // Main Selection Logic
  // -------------------------
  const handleMouseDown = (e) => {
    if (rotateEnabled) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (highlightMode && selection) {
      // start highlight
      setCurrentHighlight({ left: x, top: y, width: 0, height: 0 });
      return;
    }

    // start main selection
    setStartPos({ x, y });
    setIsSelecting(true);
  };

  const handleMouseMove = (e) => {
    if (rotateEnabled) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (highlightMode && currentHighlight) {
      const width = x - currentHighlight.left;
      const height = y - currentHighlight.top;

      setCurrentHighlight({
        left: width < 0 ? x : currentHighlight.left,
        top: height < 0 ? y : currentHighlight.top,
        width: Math.abs(width),
        height: Math.abs(height),
      });
      return;
    }

    if (!isSelecting) return;

    const width = x - startPos.x;
    const height = y - startPos.y;

    setSelection({
      left: width < 0 ? x : startPos.x,
      top: height < 0 ? y : startPos.y,
      width: Math.abs(width),
      height: Math.abs(height),
    });
  };

  const handleMouseUp = () => {
    if (rotateEnabled) return;
    setIsSelecting(false);

    if (highlightMode && currentHighlight) {
      setHighlights((prev) => [...prev, currentHighlight]);
      setCurrentHighlight(null);
    }
  };

  // -------------------------
  // Capture Screenshot
  // -------------------------
  const capture = async (task) => {

    if (!selection) return;

    const canvas = await html2canvas(containerRef.current, {
      scale: window.devicePixelRatio,
      useCORS: true,
    });

    const cropped = document.createElement("canvas");
    const ctx = cropped.getContext("2d");

    cropped.width = selection.width;
    cropped.height = selection.height;

    ctx.drawImage(
      canvas,
      selection.left,
      selection.top,
      selection.width,
      selection.height,
      0,
      0,
      selection.width,
      selection.height
    );

    // Draw highlights
    ctx.fillStyle = "rgba(255,255,0,0)";
    highlights.forEach((h) => {
      ctx.fillRect(
        h.left - selection.left,
        h.top - selection.top,
        h.width,
        h.height
      );
    });

    const link = document.createElement("a");
    link.download = "highlighted.png";
    link.href = cropped.toDataURL("image/png");
    console.log(cropped.toDataURL("image/png"))
    if (task == "download") {
      link.click();
    } else {
      setAttachmentsFiles([cropped.toDataURL("image/png")])
    }
setSelection(null)
  };

  // Expose capture function to the parent
  useImperativeHandle(ref, () => ({
    capture
  }));

  return (
    <div>
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{
          width: "100%",
          border: "2px solid black",
          position: "relative",
          userSelect: "none",
          background: "#fafafa",
          cursor: "crosshair",
        }}
      >
        {children}

        {/* Selection box */}
        {selection && (
          <div
            style={{
              position: "absolute",
              ...selection,
              border: "1px dashed red",
              pointerEvents: "none",
            }}
          />
        )}

        {/* Saved highlights */}
        {highlights.map((h, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              ...h,
              border: "3px solid red",
              pointerEvents: "none",
            }}
          />
        ))}

        {/* Active highlight */}
        {currentHighlight && (
          <div
            style={{
              position: "absolute",
              ...currentHighlight,
              pointerEvents: "none",
            }}
          />
        )}
      </div>


    </div>
  );
});

export default ScreenshotWithHighlight;
