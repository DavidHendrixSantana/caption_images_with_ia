from fastapi import FastAPI, File, UploadFile, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import os
import uuid
import shutil
import sys

# Add current directory to path
current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)
sys.path.insert(0, parent_dir)

from backend.database import get_db, init_db, Task, TaskStatus
from backend.worker import process_image_caption
from backend.models import TaskResponse, TaskStatusResponse

app = FastAPI(title="Image Captioning API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify actual frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create upload directory
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@app.on_event("startup")
async def startup_event():
    init_db()


@app.get("/")
async def root():
    return {"message": "Image Captioning API"}


@app.post("/upload", response_model=TaskResponse)
async def upload_image(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    Upload an image and create a captioning task
    """
    # Generate unique task ID
    task_id = str(uuid.uuid4())
    
    # Save uploaded file
    file_extension = os.path.splitext(file.filename)[1]
    file_path = os.path.join(UPLOAD_DIR, f"{task_id}{file_extension}")
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Create task in database
    task = Task(
        task_id=task_id,
        image_path=file_path,
        status=TaskStatus.PENDING
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    
    # Enqueue task for processing
    process_image_caption.delay(task_id, file_path)
    
    return task


@app.get("/tasks", response_model=List[TaskResponse])
async def get_all_tasks(db: Session = Depends(get_db)):
    """
    Get all tasks
    """
    tasks = db.query(Task).order_by(Task.created_at.desc()).all()
    return tasks


@app.get("/tasks/{task_id}", response_model=TaskStatusResponse)
async def get_task_status(task_id: str, db: Session = Depends(get_db)):
    """
    Get task status by task ID
    """
    task = db.query(Task).filter(Task.task_id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return task


@app.get("/health")
async def health_check():
    return {"status": "healthy"}

