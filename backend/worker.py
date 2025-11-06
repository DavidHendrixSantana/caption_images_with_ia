from celery import Celery
from PIL import Image
from transformers import AutoProcessor, BlipForConditionalGeneration
import os
import sys
import traceback

# Add current directory to path for imports
current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)
sys.path.insert(0, parent_dir)

from backend.database import SessionLocal, Task, TaskStatus

# Initialize Celery app
celery_app = Celery(
    'caption_worker',
    broker='redis://redis:6379/0',
    backend='redis://redis:6379/0'
)

# Load model globally (only once)
print("Loading captioning model...")
processor = AutoProcessor.from_pretrained("Salesforce/blip-image-captioning-base")
model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base")
print("Model loaded successfully!")


@celery_app.task(bind=True)
def process_image_caption(self, task_id: str, image_path: str):
    """
    Process image captioning task
    """
    db = SessionLocal()
    try:
        # Update status to processing
        task = db.query(Task).filter(Task.task_id == task_id).first()
        if not task:
            return {"status": "error", "message": "Task not found"}
        
        task.status = TaskStatus.PROCESSING
        db.commit()
        
        # Load and process image
        image = Image.open(image_path).convert('RGB')
        
        # Generate caption
        text = "the image of"
        inputs = processor(images=image, text=text, return_tensors="pt")
        outputs = model.generate(**inputs, max_length=50)
        caption = processor.decode(outputs[0], skip_special_tokens=True)
        
        # Update task with result
        task.status = TaskStatus.COMPLETED
        task.caption = caption
        db.commit()
        
        return {"status": "success", "caption": caption}
        
    except Exception as e:
        # Update task with error
        if task:
            task.status = TaskStatus.FAILED
            task.error_message = str(e)
            db.commit()
        
        print(f"Error processing task {task_id}: {traceback.format_exc()}")
        return {"status": "error", "message": str(e)}
    
    finally:
        db.close()

