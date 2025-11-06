from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class TaskCreate(BaseModel):
    pass  # No input needed, just image upload


class TaskResponse(BaseModel):
    id: int
    task_id: str
    image_path: str
    status: str
    caption: Optional[str]
    error_message: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TaskStatusResponse(BaseModel):
    task_id: str
    status: str
    caption: Optional[str]
    error_message: Optional[str]


