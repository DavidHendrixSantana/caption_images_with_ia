# Image Captioning Application

A full-stack application for uploading images and generating AI-powered captions using the BLIP model. Built with FastAPI, React, PostgreSQL, Redis, and Celery.

## Architecture

The application uses a microservices architecture with the following components:

- **Frontend**: React application for uploading images and viewing results
- **Backend API**: FastAPI REST API for handling uploads and task management
- **Worker**: Celery worker that processes images asynchronously
- **Database**: PostgreSQL for storing task information
- **Queue**: Redis for task queuing and message brokering

## Features

- 🖼️ Drag and drop image upload
- ⚡ Asynchronous image processing with Celery
- 📊 Real-time task status updates (polling every 2 seconds)
- 💾 PostgreSQL database for task persistence
- 🐳 Docker Compose for easy deployment
- 🎨 Modern, responsive UI

## Prerequisites

- Docker and Docker Compose
- (Optional) Node.js and npm if running frontend locally

## Quick Start

### Using Docker Compose (Recommended)

1. Clone the repository:
```bash
git clone <your-repo-url>
cd caption_images
```

2. Build and start all services:
```bash
docker-compose up --build
```

3. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

The first time you run this, it will download the BLIP model (~1.5GB) which may take a few minutes.

### Local Development

#### Backend

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Start PostgreSQL and Redis (via Docker Compose):
```bash
docker-compose up postgres redis
```

4. Run the FastAPI server:
```bash
uvicorn backend.main:app --reload
```

5. Run the Celery worker (in another terminal):
```bash
celery -A backend.worker worker --loglevel=info
```

#### Frontend

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

## API Endpoints

- `POST /upload` - Upload an image and create a captioning task
- `GET /tasks` - Get all tasks with their status and results
- `GET /tasks/{task_id}` - Get a specific task by ID
- `GET /health` - Health check endpoint

## Task Flow

1. User uploads an image via the frontend
2. Backend saves the image and creates a task with `PENDING` status
3. Task is enqueued to Celery via Redis
4. Worker picks up the task and updates status to `PROCESSING`
5. Worker generates caption using BLIP model
6. Worker updates task status to `COMPLETED` with the caption
7. Frontend polls `/tasks` endpoint to display updated results

## Directory Structure

```
caption_images/
├── backend/
│   ├── __init__.py
│   ├── main.py          # FastAPI application
│   ├── worker.py        # Celery worker tasks
│   ├── database.py      # Database models and connection
│   └── models.py        # Pydantic models
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.js       # Main React component
│   │   ├── index.js     # React entry point
│   │   └── index.css    # Styles
│   └── package.json
├── uploads/             # Uploaded images (created at runtime)
├── docker-compose.yml   # Docker Compose configuration
├── Dockerfile           # Backend image
├── Dockerfile.worker    # Worker image
├── Dockerfile.frontend  # Frontend image
├── requirements.txt     # Python dependencies
└── README.md
```

## Environment Variables

The following environment variables can be configured:

- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection string
- `REACT_APP_API_URL`: Backend API URL for frontend

## Notes

- The BLIP model is loaded once when the worker starts (not on every request)
- Tasks persist in PostgreSQL even after services restart
- The frontend polls the backend every 2 seconds for updates
- Uploaded images are stored in the `uploads/` directory
- Model downloads are cached in Docker volumes

## Troubleshooting

### Worker not processing tasks
- Check that Redis is running and accessible
- Verify the worker logs for errors
- Ensure the database connection is working

### Frontend can't connect to backend
- Verify backend is running on port 8000
- Check CORS settings in `backend/main.py`
- Ensure `REACT_APP_API_URL` is set correctly

### Model download issues
- The first run downloads ~1.5GB model - be patient
- Check internet connection
- Verify sufficient disk space

## License

MIT License


