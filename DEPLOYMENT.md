# Deployment Guide

This guide provides step-by-step instructions for deploying the Image Captioning Application.

## Prerequisites

1. **Docker** (version 20.10 or later)
2. **Docker Compose** (version 1.29 or later)

### Verify Installation

```bash
docker --version
docker-compose --version
```

## Quick Start Deployment

### Step 1: Clone/Download the Project

```bash
# If using git
git clone <repository-url>
cd caption_images

# Or extract the project files to a directory
```

### Step 2: Navigate to Project Directory

```bash
cd caption_images
```

### Step 3: Build and Start Services

```bash
# Build and start all services in detached mode
docker-compose up -d --build

# Or run in foreground to see logs
docker-compose up --build
```

### Step 4: Monitor Services

```bash
# View logs for all services
docker-compose logs -f

# View logs for a specific service
docker-compose logs -f backend
docker-compose logs -f worker
docker-compose logs -f frontend

# Check service status
docker-compose ps
```

### Step 5: Access the Application

Once all services are running:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Alternative API Docs**: http://localhost:8000/redoc

## First Run Notes

### Model Download

On the **first run**, the worker will download the BLIP image captioning model (~1.5GB). This happens automatically in the background. You can monitor the download in the worker logs:

```bash
docker-compose logs -f worker
```

Look for messages like:
```
Loading captioning model...
Model loaded successfully!
```

This may take 5-15 minutes depending on your internet connection.

### Service Startup Order

Services start in this order due to health checks:

1. PostgreSQL (waits for health check)
2. Redis (waits for health check)
3. Backend API (waits for PostgreSQL and Redis)
4. Worker (waits for Backend API)
5. Frontend (waits for Backend API)

## Troubleshooting

### Services Won't Start

```bash
# Stop all services
docker-compose down

# Remove volumes (WARNING: This deletes your database)
docker-compose down -v

# Rebuild without cache
docker-compose build --no-cache

# Start again
docker-compose up -d
```

### Worker Not Processing Tasks

1. **Check Redis connection**:
```bash
docker-compose logs redis
```

2. **Check Worker logs**:
```bash
docker-compose logs worker
```

3. **Restart worker**:
```bash
docker-compose restart worker
```

### Backend API Not Responding

1. **Check backend logs**:
```bash
docker-compose logs backend
```

2. **Verify database connection**:
```bash
# Connect to postgres
docker-compose exec postgres psql -U user -d captiondb

# List tables
\dt

# Exit
\q
```

3. **Restart backend**:
```bash
docker-compose restart backend
```

### Frontend Can't Connect to Backend

1. **Check environment variable**:
```bash
docker-compose exec frontend env | grep API_URL
```

2. **Verify backend is running**:
```bash
curl http://localhost:8000/health
```

3. **Check CORS settings** in `backend/main.py`

### Database Connection Issues

1. **Reset database**:
```bash
# Stop services
docker-compose down

# Remove volumes
docker-compose down -v

# Start again
docker-compose up -d
```

### Out of Memory Errors

The worker needs at least 4GB RAM for model loading. If you encounter memory issues:

1. **Reduce worker resources** in `docker-compose.yml`:
```yaml
worker:
  deploy:
    resources:
      limits:
        cpus: '1.0'
        memory: 2G
```

2. **Restart Docker** to free up memory

### Port Conflicts

If ports 3000, 8000, 5432, or 6379 are in use:

Edit `docker-compose.yml` to use different ports:
```yaml
backend:
  ports:
    - "8001:8000"  # Change 8000 to 8001

frontend:
  ports:
    - "3001:3000"  # Change 3000 to 3001
```

Then update `REACT_APP_API_URL` in `docker-compose.yml`:
```yaml
frontend:
  environment:
    REACT_APP_API_URL: http://localhost:8001
```

## Common Operations

### Stop Services

```bash
# Stop without removing containers
docker-compose stop

# Stop and remove containers
docker-compose down

# Stop and remove containers + volumes (deletes DB)
docker-compose down -v
```

### Update Application

```bash
# Pull latest changes (if using git)
git pull

# Rebuild and restart
docker-compose up -d --build
```

### View Service Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 backend
```

### Access Container Shell

```bash
# Backend
docker-compose exec backend /bin/bash

# Frontend
docker-compose exec frontend /bin/sh

# Database
docker-compose exec postgres psql -U user -d captiondb

# Redis
docker-compose exec redis redis-cli
```

### Clean Up Everything

```bash
# Stop and remove containers, networks, volumes, and images
docker-compose down -v --rmi all

# Remove orphaned images
docker system prune -a
```

## Production Deployment Considerations

### Security

1. **Change default passwords** in `docker-compose.yml`:
   - PostgreSQL user/password
   - Database name

2. **Restrict CORS** in `backend/main.py`:
```python
allow_origins=["https://yourdomain.com"]
```

3. **Use environment variables** instead of hardcoded values

4. **Enable HTTPS** with a reverse proxy (nginx, traefik)

5. **Set resource limits** to prevent resource exhaustion

### Scalability

1. **Scale workers**:
```bash
docker-compose up -d --scale worker=3
```

2. **Use external PostgreSQL** and Redis instances

3. **Add load balancer** for backend API

4. **Use CDN** for frontend static assets

### Monitoring

1. Add monitoring stack (Prometheus, Grafana)
2. Set up log aggregation (ELK, Loki)
3. Implement health check endpoints
4. Add metrics collection

### Backup

1. **Backup PostgreSQL**:
```bash
docker-compose exec postgres pg_dump -U user captiondb > backup.sql
```

2. **Restore PostgreSQL**:
```bash
docker-compose exec -T postgres psql -U user captiondb < backup.sql
```

3. **Backup uploaded images**:
```bash
tar -czf uploads-backup.tar.gz uploads/
```

## Performance Tuning

### Worker Concurrency

Edit `docker-compose.yml` to adjust worker concurrency:
```yaml
worker:
  command: celery -A backend.worker worker --loglevel=info --concurrency=4
```

### Database Optimization

1. Add indexes on frequently queried columns
2. Tune PostgreSQL configuration
3. Use connection pooling

### Caching

1. Cache model predictions
2. Use Redis for session storage
3. Implement CDN for static files

## Support

For issues or questions:
1. Check logs: `docker-compose logs -f`
2. Review README.md for architecture details
3. Check GitHub issues
4. Open a new issue with logs

## Next Steps

After successful deployment:
1. ✅ Test image upload
2. ✅ Verify task processing
3. ✅ Check database persistence
4. ✅ Monitor resource usage
5. ✅ Set up backups
6. ✅ Configure monitoring


