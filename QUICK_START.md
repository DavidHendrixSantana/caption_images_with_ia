# Quick Start Guide

Get the Image Captioning application running in 3 steps!

## 🚀 Quick Start (5 minutes)

### Step 1: Ensure Docker is Running

```bash
# Check Docker is running
docker --version
docker-compose --version
```

### Step 2: Build and Start

```bash
# Build and start all services
docker-compose up --build
```

**First time?** The BLIP model (~1.5GB) will download automatically. This takes 5-15 minutes.

### Step 3: Open Your Browser

- **Frontend**: http://localhost:3000
- **API Docs**: http://localhost:8000/docs

## 🎯 What Happens Next?

1. **Upload an image** using drag & drop
2. **View task status** in the table
3. **See AI-generated captions** automatically

## ⚠️ Common Issues

### "Port already in use"
Stop conflicting services or change ports in `docker-compose.yml`

### "Out of memory"
The worker needs 4GB RAM. Close other applications.

### "Services won't start"
```bash
docker-compose down
docker-compose up --build
```

### "Model download slow"
First download is ~1.5GB. Be patient! Subsequent runs are instant.

## 📚 More Help

- **Full deployment guide**: See [DEPLOYMENT.md](DEPLOYMENT.md)
- **Architecture details**: See [README.md](README.md)
- **View logs**: `docker-compose logs -f`

## 🛑 Stop the Application

```bash
# Press Ctrl+C if running in foreground

# Or if in background:
docker-compose down
```

## 🔄 Restart

```bash
docker-compose restart
```

That's it! 🎉


