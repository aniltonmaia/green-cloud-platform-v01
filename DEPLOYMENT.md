# Deploy Instructions for Green Cloud Platform v1.0

## GitHub Repository Setup

### 1. Create Repository on GitHub
1. Go to https://github.com and sign in
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Repository name: `green-cloud-platform-v01`
5. Description: `Green Cloud Analytics Platform v1.0 - Stable version for energy efficiency and carbon emissions analysis in datacenters`
6. Set as **Public**
7. **DO NOT** initialize with README, .gitignore, or license (we already have them)
8. Click "Create repository"

### 2. Push to New Repository
After creating the repository on GitHub, run these commands:

```bash
# Add the new repository as remote
git remote add v01 https://github.com/YOUR_USERNAME/green-cloud-platform-v01.git

# Push to the new repository
git push v01 main
```

## Quick Start Instructions

### Method 1: Using Batch File (Windows)
```bash
# Run the setup script
start_green_cloud.bat
```

### Method 2: Manual Setup
```bash
# Start Backend
cd backend
npm install
npm start

# Start Frontend (in new terminal)
cd ..
python -m http.server 8080
```

### Access Points
- Frontend: http://localhost:8080
- Backend API: http://localhost:3001
- Health Check: http://localhost:3001/health
- API Documentation: http://localhost:3001/api

## Production Deployment

### Using Docker
```bash
docker-compose up -d
```

### Manual Production Setup
1. Configure environment variables
2. Set up reverse proxy (nginx/Apache)
3. Configure SSL certificates
4. Set up process manager (PM2 for Node.js)
5. Configure database for production

## Version Information
- Version: 1.0.0
- Release Date: March 2026
- Node.js: v25.8.0+
- Python: 3.7+ (for HTTP server)
- Browser: Modern browsers with ES6+ support
