'''
import os
import shutil
import subprocess
import glob
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Gaussian Training API")

# --- CORS CONFIGURATION ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- BASE PATHS ---
BASE_DIR = "/home/verababu/Downloads/hydroavia/Backend"
BASE_MISSIONS_DIR = os.path.join(BASE_DIR, "public/missions")
BASE_TEMP_OUTPUT = os.path.join(BASE_DIR, "temp_outputs")
PLY_FILES_ROOT = os.path.join(BASE_DIR, "plyfiles")

# Ensure directories exist
for folder in [BASE_MISSIONS_DIR, BASE_TEMP_OUTPUT, PLY_FILES_ROOT]:
    os.makedirs(folder, exist_ok=True)

# --- DATA MODELS (Schemas) ---
class MissionCreate(BaseModel):
    missisonfolderName: str

class TrainingStart(BaseModel):
    mission_folder: str

# --- BACKGROUND WORKER ---
def run_training_task(mission_id: str, input_dir: str, temp_out_dir: str):
    """The heavy lifting happens here in the background."""
    try:
        abs_input = os.path.abspath(input_dir)
        abs_temp_out = os.path.abspath(temp_out_dir)

        bash_script = (
            "source /opt/conda/etc/profile.d/conda.sh && "
            "conda activate gsplat && "
            "python3 convert.py -s images && "
            "python3 train.py -s images -m /workspace/output --iterations 1000 --save_iterations 1000 && "
            "chown -R 1000:1000 /workspace/output"
        )

        docker_cmd = [
            "docker", "run", "--rm", "--gpus", "all",
            "-v", f"{abs_input}:/workspace/images/input",
            "-v", f"{abs_temp_out}:/workspace/output",
            "gsplat-image", "bash", "-c", bash_script
        ]

        process = subprocess.Popen(docker_cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        for line in process.stdout:
            print(f"[{mission_id[:8]}] {line.strip()}")
        process.wait()

        # Extraction logic
        search_pattern = os.path.join(abs_temp_out, "**/point_cloud.ply")
        found_files = glob.glob(search_pattern, recursive=True)

        if found_files:
            source_ply = found_files[0]
            final_destination = os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply")
            shutil.move(source_ply, final_destination)
            print(f"✅ SUCCESS: Saved as {final_destination}")
            shutil.rmtree(abs_temp_out)
        else:
            print(f"❌ FAILED: point_cloud.ply not found for {mission_id}")

    except Exception as e:
        print(f"❌ Error: {str(e)}")

# --- API ROUTES ---

@app.post("/api/createmission")
async def create_mission(data: MissionCreate):
    mission_id = data.missisonfolderName
    if not mission_id:
        raise HTTPException(status_code=400, detail="mission ID required")
    
    path = os.path.join(BASE_MISSIONS_DIR, mission_id)
    os.makedirs(path, exist_ok=True)
    return {"status": True, "id": mission_id, "path": path}

@app.post("/api/start-training")
async def start_training(data: TrainingStart, background_tasks: BackgroundTasks):
    mission_folder_name = data.mission_folder
    
    if not mission_folder_name:
        raise HTTPException(status_code=400, detail="mission_folder required")

    # Clean ID
    mission_id = mission_folder_name.replace("mission_", "")

    input_dir = os.path.join(BASE_MISSIONS_DIR, mission_folder_name)
    temp_out_dir = os.path.join(BASE_TEMP_OUTPUT, mission_id)
    
    if not os.path.exists(input_dir):
        raise HTTPException(status_code=404, detail="Mission folder not found")

    os.makedirs(temp_out_dir, exist_ok=True)

    # Use FastAPI BackgroundTasks instead of threading.Thread
    background_tasks.add_task(run_training_task, mission_id, input_dir, temp_out_dir)

    return {"status": True, "message": f"Training started for ID: {mission_id}"}

if __name__ == "__main__":
    import uvicorn
    # Equivalent to app.run()
    uvicorn.run(app, host="0.0.0.0", port=5000)
    
    

'''


import os
import shutil
import subprocess
import glob
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator  # Updated import
import uvicorn

class Config:
    """Configuration class for all paths and settings."""
    BASE_DIR = Path("/home/verababu/Downloads/hydroavia/Backend")
    BASE_MISSIONS_DIR = BASE_DIR / "public/missions"
    BASE_TEMP_OUTPUT = BASE_DIR / "temp_outputs"
    PLY_FILES_ROOT = BASE_DIR / "plyfiles"
    
    DOCKER_IMAGE = "gsplat-image"
    CONDA_ENV = "gsplat"
    
    @classmethod
    def ensure_directories(cls):
        """Ensure all required directories exist."""
        for folder in [cls.BASE_MISSIONS_DIR, cls.BASE_TEMP_OUTPUT, cls.PLY_FILES_ROOT]:
            folder.mkdir(parents=True, exist_ok=True)

class MissionData(BaseModel):
    """Input schema for mission creation."""
    missisonfolderName: str
    
    @field_validator('missisonfolderName')  # Pydantic V2 syntax
    @classmethod
    def validate_mission_name(cls, v):
        if not v or len(v.strip()) == 0:
            raise ValueError('mission ID required')
        return v.strip()

class TrainingData(BaseModel):
    """Input schema for training start."""
    mission_folder: str
    
    @field_validator('mission_folder')  # Pydantic V2 syntax
    @classmethod
    def validate_mission_folder(cls, v):
        if not v or len(v.strip()) == 0:
            raise ValueError('mission_folder required')
        return v.strip()

class DockerTrainer:
    """Handles Docker-based Gaussian Splatting training."""
    
    def __init__(self, config: Config):
        self.config = config
    
    def extract_mission_id(self, mission_folder: str) -> str:
        """Extract clean mission ID from folder name."""
        return mission_folder.replace("mission_", "")
    
    def build_docker_command(self, mission_id: str, input_dir: str, output_dir: str) -> list:
        """Build Docker command for training."""
        abs_input = Path(input_dir).resolve()
        abs_output = Path(output_dir).resolve()
        
        bash_script = (
            "source /opt/conda/etc/profile.d/conda.sh && "
            f"conda activate {self.config.CONDA_ENV} && "
            "python3 convert.py -s images && "
            "python3 train.py -s images -m /workspace/output --iterations 1000 --save_iterations 1000 && "
            "chown -R 1000:1000 /workspace/output"
        )
        
        return [
            "docker", "run", "--rm", "--gpus", "all",
            "-v", f"{abs_input}:/workspace/images/input",
            "-v", f"{abs_output}:/workspace/output",
            self.config.DOCKER_IMAGE, "bash", "-c", bash_script
        ]
    
    def run_training(self, mission_id: str, input_dir: str, output_dir: str):
        """Execute training in Docker container."""
        try:
            docker_cmd = self.build_docker_command(mission_id, input_dir, output_dir)
            process = subprocess.Popen(
                docker_cmd, 
                stdout=subprocess.PIPE, 
                stderr=subprocess.STDOUT, 
                text=True,
                bufsize=1,
                universal_newlines=True
            )
            
            # Stream logs
            for line in iter(process.stdout.readline, ''):
                print(f"[{mission_id[:8]}] {line.strip()}")
            
            process.wait()
            return process.returncode == 0
            
        except Exception as e:
            print(f"❌ Docker Error for {mission_id}: {str(e)}")
            return False

class FileProcessor:
    """Handles file operations for PLY extraction and cleanup."""
    
    def __init__(self, config: Config):
        self.config = config
        self.ply_pattern = "**/point_cloud.ply"
    
    def extract_ply_file(self, temp_output_dir: str, mission_id: str) -> bool:
        """Extract PLY file from temp directory and move to final location."""
        try:
            abs_temp_dir = Path(temp_output_dir).resolve()
            search_pattern = abs_temp_dir / self.ply_pattern
            found_files = list(abs_temp_dir.rglob(self.ply_pattern))  # Fixed: use rglob for recursive
            
            if found_files:
                source_ply = found_files[0]
                final_destination = self.config.PLY_FILES_ROOT / f"{mission_id}.ply"
                shutil.move(str(source_ply), str(final_destination))
                print(f"✅ SUCCESS: Saved as {final_destination}")
                return True
            else:
                print(f"❌ FAILED: point_cloud.ply not found for {mission_id}")
                return False
                
        except Exception as e:
            print(f"❌ File extraction error: {str(e)}")
            return False
    
    def cleanup_temp_dir(self, temp_output_dir: str):
        """Clean up temporary output directory."""
        try:
            shutil.rmtree(temp_output_dir)
        except Exception as e:
            print(f"⚠️ Cleanup warning: {str(e)}")

class MissionManager:
    """Manages mission folder operations."""
    
    def __init__(self, config: Config):
        self.config = config
    
    def create_mission_folder(self, mission_id: str) -> Path:
        """Create mission folder and return path."""
        path = self.config.BASE_MISSIONS_DIR / mission_id
        path.mkdir(parents=True, exist_ok=True)
        return path
    
    def mission_folder_exists(self, mission_folder: str) -> bool:
        """Check if mission folder exists."""
        path = self.config.BASE_MISSIONS_DIR / mission_folder
        return path.exists()

class TrainingService:
    """Orchestrates the complete training workflow."""
    
    def __init__(self, config: Config):
        self.config = config
        self.docker_trainer = DockerTrainer(config)
        self.file_processor = FileProcessor(config)
        self.mission_manager = MissionManager(config)
    
    def run_training_task(self, mission_id: str, input_dir: str, temp_out_dir: str):
        """Complete training workflow."""
        print(f"🚀 Starting training for mission: {mission_id}")
        
        # Run Docker training
        training_success = self.docker_trainer.run_training(mission_id, input_dir, temp_out_dir)
        
        if training_success:
            # Extract PLY file
            ply_extracted = self.file_processor.extract_ply_file(temp_out_dir, mission_id)
            if ply_extracted:
                self.file_processor.cleanup_temp_dir(temp_out_dir)
        else:
            print(f"❌ Training failed for {mission_id}")
            self.file_processor.cleanup_temp_dir(temp_out_dir)

class GaussianTrainingAPI:
    """Main FastAPI application with dependency injection."""
    
    def __init__(self):
        self.config = Config()
        self.config.ensure_directories()
        self.training_service = TrainingService(self.config)
        self.app = FastAPI(title="Gaussian Training API")
        self._setup_middleware()
        self._setup_routes()
    
    def _setup_middleware(self):
        """Configure CORS middleware."""
        self.app.add_middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_methods=["*"],
            allow_headers=["*"],
        )
    
    def _setup_routes(self):
        """Setup API routes."""
        @self.app.post("/api/createmission")
        async def create_mission(data: MissionData):
            path = self.training_service.mission_manager.create_mission_folder(data.missisonfolderName)
            return {"status": True, "id": data.missisonfolderName, "path": str(path)}
        
        @self.app.post("/api/start-training")
        async def start_training(data: TrainingData, background_tasks: BackgroundTasks):
            mission_folder_name = data.mission_folder
            mission_id = self.training_service.docker_trainer.extract_mission_id(mission_folder_name)
            
            input_dir = str(self.config.BASE_MISSIONS_DIR / mission_folder_name)
            temp_out_dir = str(self.config.BASE_TEMP_OUTPUT / mission_id)
            
            if not self.training_service.mission_manager.mission_folder_exists(mission_folder_name):
                raise HTTPException(status_code=404, detail="Mission folder not found")
            
            Path(temp_out_dir).mkdir(parents=True, exist_ok=True)
            
            background_tasks.add_task(
                self.training_service.run_training_task, 
                mission_id, 
                input_dir, 
                temp_out_dir
            )
            
            return {"status": True, "message": f"Training started for ID: {mission_id}"}
    
    def run(self, host: str = "0.0.0.0", port: int = 5000):
        """Run the FastAPI application."""
        uvicorn.run(self.app, host=host, port=port)

# Entry point
if __name__ == "__main__":
    api = GaussianTrainingAPI()
    api.run()


'''
 
 
 
import os
import shutil
import subprocess
import glob
import time
import torch
from pathlib import Path
from fastapi import FastAPI, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
from ultralytics import YOLO
from pymongo import MongoClient
from bson import ObjectId

class Config:
    BASE_DIR = Path("/home/verababu/Downloads/hydroavia/Backend")
    BASE_MISSIONS_DIR = BASE_DIR / "public/missions"
    BASE_TEMP_OUTPUT = BASE_DIR / "temp_outputs"
    PLY_FILES_ROOT = BASE_DIR / "plyfiles"
    
    # --- MONGODB CONFIG ---
    MONGO_URI = "mongodb://localhost:27017"
    DB_NAME = "missions" 
    COLLECTION_NAME = "hydroavia_missions"

    DOCKER_IMAGE = "gsplat-image"
    YOLO_MODEL_PATH = "yolov8s.pt" 
    
    @classmethod
    def ensure_directories(cls):
        for folder in [cls.BASE_MISSIONS_DIR, cls.BASE_TEMP_OUTPUT, cls.PLY_FILES_ROOT]:
            folder.mkdir(parents=True, exist_ok=True)

# YOLO Init
torch.serialization.weights_only_default = False 
yolo_model = YOLO(Config.YOLO_MODEL_PATH)
torch.serialization.weights_only_default = True 

class MissionData(BaseModel):
    missisonfolderName: str

class TrainingData(BaseModel):
    mission_folder: str
    collection_name: str 

class TrainingService:
    def __init__(self, config: Config):
        self.config = config
        self.client = MongoClient(self.config.MONGO_URI)
        self.db = self.client[self.config.DB_NAME]

    def run_training_task(self, mission_id: str, input_dir: str, temp_out_dir: str):
        print(f"🚀 Starting pipeline for mission: {mission_id}")
        start_time = time.time()
        
        # 1. YOLO DETECTION
        image_files = list(Path(input_dir).rglob("*.jpg")) + list(Path(input_dir).rglob("*.png"))
        object_counts = {}
        
        if image_files:
            print(f"📸 Scanning {len(image_files)} images...")
            try:
                for img in image_files:
                    results = yolo_model(str(img), imgsz=640, verbose=False, device='cuda')
                    for result in results:
                        for box in result.boxes:
                            label = yolo_model.names[int(box.cls)]
                            object_counts[label] = object_counts.get(label, 0) + 1
                torch.cuda.empty_cache()
            except Exception as e:
                print(f"⚠️ YOLO Scan warning: {e}")

        # 2. 3D TRAINING (Docker)
        try:
            abs_input, abs_temp_out = os.path.abspath(input_dir), os.path.abspath(temp_out_dir)
            bash_script = (
                "source /opt/conda/etc/profile.d/conda.sh && conda activate gsplat && "
                "python3 convert.py -s images && "
                "python3 train.py -s images -m /workspace/output --iterations 1000 && "
                "chown -R 1000:1000 /workspace/output"
            )
            docker_cmd = ["docker", "run", "--rm", "--gpus", "all", "-v", f"{abs_input}:/workspace/images/input", "-v", f"{abs_temp_out}:/workspace/output", self.config.DOCKER_IMAGE, "bash", "-c", bash_script]

            process = subprocess.Popen(docker_cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
            for line in process.stdout: print(f"[{mission_id[:8]}] {line.strip()}")
            process.wait()

            found_files = glob.glob(os.path.join(abs_temp_out, "**/point_cloud.ply"), recursive=True)
            if found_files:
                shutil.move(found_files[0], self.config.PLY_FILES_ROOT / f"{mission_id}.ply")
                shutil.rmtree(abs_temp_out)
        except Exception as e:
            print(f"❌ Training Error: {str(e)}")
        
        # 3. DIRECT DB UPDATE
        processing_min = round((time.time() - start_time) / 60, 2)
        try:
            mission_col = self.db[self.config.COLLECTION_NAME]
            mission_col.update_one(
                {"_id": ObjectId(mission_id)},
                {"$set": {
                    "inventory": object_counts,
                    "histogramData": object_counts,
                    "imageCount": len(image_files),
                    "processingTime": f"{processing_min} min",
                    "status": "Completed"
                }}
            )
            print(f"✅ SUCCESS: DB updated for {mission_id}")
        except Exception as e:
            print(f"❌ DB update failed: {str(e)}")

class GaussianTrainingAPI:
    def __init__(self):
        self.config = Config()
        self.config.ensure_directories()
        self.service = TrainingService(self.config)
        self.app = FastAPI()
        
        self.app.add_middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_methods=["*"],
            allow_headers=["*"],
        )

        # RESTORED THIS ENDPOINT
        @self.app.post("/api/createmission")
        async def create_mission(data: MissionData):
            path = self.config.BASE_MISSIONS_DIR / data.missisonfolderName
            path.mkdir(parents=True, exist_ok=True)
            return {"status": True, "path": str(path)}

        @self.app.post("/api/start-training")
        async def start_training(data: TrainingData, background_tasks: BackgroundTasks):
            m_id = data.mission_folder.replace("mission_", "")
            i_dir = str(self.config.BASE_MISSIONS_DIR / data.mission_folder)
            t_dir = str(self.config.BASE_TEMP_OUTPUT / m_id)
            background_tasks.add_task(self.service.run_training_task, m_id, i_dir, t_dir)
            return {"status": True, "message": "Pipeline started"}

    def run(self):
        uvicorn.run(self.app, host="0.0.0.0", port=5000)

if __name__ == "__main__":
    GaussianTrainingAPI().run()
    
'''
    
