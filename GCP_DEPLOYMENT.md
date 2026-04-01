# Deploy to Google Cloud Run

## Prerequisites

1. **Install Google Cloud CLI (gcloud)**
   - Download from: https://cloud.google.com/sdk/docs/install
   - For Windows: Download the Google Cloud SDK installer

2. **Authenticate with Google Cloud**
   ```powershell
   gcloud auth login
   ```

3. **Set your GCP Project**
   ```powershell
   gcloud config set project decodefour
   ```

## Deployment Options

### Option 1: Using Automated Deployment Script (Recommended)

Once gcloud is installed:

```powershell
# Make the script executable
chmod +x deploy/deploy-all.sh

# Run the automated deployment
./deploy/deploy-all.sh
```

This script will:
- Enable all required APIs
- Create service accounts
- Configure IAM roles
- Build and push Docker image
- Deploy to Cloud Run
- Configure monitoring

### Option 2: Using Cloud Build from GitHub/Source

1. **Connect Your Repository**
   - Push code to GitHub
   - Or push to Google Cloud Source Repositories

2. **Create Cloud Build Trigger**
   - Go to Cloud Console → Cloud Build → Triggers
   - Connect your repository
   - Configure build settings
   - Automatic deployment on push

3. **Cloud Build Configuration (cloudbuild.yaml)**

```yaml
steps:
  # Build the Docker image
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'us-central1-docker.pkg.dev/decodefour/mpesa-express-mcp-repo/mpesa-express-mcp:$COMMIT_SHA', '.']

  # Push to Artifact Registry
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'us-central1-docker.pkg.dev/decodefour/mpesa-express-mcp-repo/mpesa-express-mcp:$COMMIT_SHA']

  # Deploy to Cloud Run
  - name: 'gcr.io/cloud-builders/gke-deploy'
    args:
      - run
      - --filename=deploy/
      - --image=us-central1-docker.pkg.dev/decodefour/mpesa-express-mcp-repo/mpesa-express-mcp:$COMMIT_SHA
      - --location=us-central1
      - --namespace=default

images:
  - 'us-central1-docker.pkg.dev/decodefour/mpesa-express-mcp-repo/mpesa-express-mcp:$COMMIT_SHA'
```

### Option 3: Push to Cloud Source Repositories

```powershell
# Set up Cloud Source Repository
gcloud source repos create mpesa-express-mcp

# Add remote
git remote add google https://source.developers.google.com/p/decodefour/r/mpesa-express-mcp

# Push code
git push google main
```

### Option 4: Manual Deployment via gcloud CLI

Once gcloud is installed:

```powershell
# Set project
gcloud config set project decodefour

# Enable APIs
gcloud services enable run.googleapis.com containerregistry.googleapis.com

# Build image
gcloud builds submit . --tag gcr.io/decodefour/mpesa-express-mcp:latest

# Deploy to Cloud Run
gcloud run deploy mpesa-express-mcp `
  --image gcr.io/decodefour/mpesa-express-mcp:latest `
  --platform managed `
  --region us-central1 `
  --allow-unauthenticated
```

## Quick Steps to Get Started

### 1. Install gcloud CLI

**Windows (PowerShell)**:
```powershell
# Download the installer from https://cloud.google.com/sdk/docs/install
# OR use Chocolatey if installed
choco install google-cloud-sdk

# After installation, restart PowerShell and verify:
gcloud --version
```

### 2. Initialize gcloud

```powershell
gcloud init
# Follow prompts to:
# - Log in to Google account
# - Select project: decodefour
# - Set region: us-central1
```

### 3. Deploy Using Automation Script

```powershell
# Navigate to project
cd c:\Users\Administrator\Desktop\decode

# Make script executable (Git Bash or WSL)
# OR run deployment commands directly:
gcloud services enable run.googleapis.com `
  containerregistry.googleapis.com `
  firestore.googleapis.com `
  logging.googleapis.com `
  monitoring.googleapis.com `
  secretmanager.googleapis.com `
  iam.googleapis.com

# Create service account
gcloud iam service-accounts create mpesa-express-mcp-sa `
  --display-name="MPESA Express MCP Service Account"

# Build and deploy
gcloud builds submit . `
  --tag gcr.io/decodefour/mpesa-express-mcp:latest

gcloud run deploy mpesa-express-mcp `
  --image gcr.io/decodefour/mpesa-express-mcp:latest `
  --region us-central1 `
  --allow-unauthenticated `
  --memory 512Mi
```

### 4. Verify Deployment

```powershell
# Get service URL
$SERVICE_URL = $(gcloud run services describe mpesa-express-mcp --region us-central1 --format='value(status.url)')

# Test health endpoint
curl "$SERVICE_URL/health"

# View logs
gcloud logging read "resource.type=cloud_run_revision" --limit 20
```

## Troubleshooting

### gcloud command not found

**Solution**: Install Google Cloud SDK from https://cloud.google.com/sdk/docs/install

### Authentication errors

```powershell
# Re-authenticate
gcloud auth login

# Check current authentication
gcloud auth list
```

### Project not set

```powershell
# List available projects
gcloud projects list

# Set project
gcloud config set project decodefour

# Verify
gcloud config get-value project
```

### Permission denied

```powershell
# Check if APIs are enabled
gcloud services list --enabled

# Enable missing APIs
gcloud services enable run.googleapis.com
```

## Next: Continuous Deployment

Once your service is deployed, set up automated deployments:

1. **Via GitHub Actions**
   - Configure `.github/workflows/deploy.yml`
   - Add secrets: `WIF_PROVIDER`, `WIF_SERVICE_ACCOUNT`
   - Automated deployment on push to main

2. **Via Cloud Build**
   - Connect GitHub/Cloud Source Repos
   - Automatic builds and deployments
   - See `cloudbuild.yaml` in project root

## Useful Commands

```powershell
# List all Cloud Run services
gcloud run services list --region us-central1

# Get service details
gcloud run services describe mpesa-express-mcp --region us-central1

# View recent deployments
gcloud run revisions list --region us-central1 --service mpesa-express-mcp

# Stream logs in real-time
gcloud logging read --tail --format=json `
  "resource.type=cloud_run_revision AND resource.labels.service_name=mpesa-express-mcp"

# Update service configuration
gcloud run services update mpesa-express-mcp `
  --region us-central1 `
  --memory 1Gi `
  --cpu 2

# Check service URL
gcloud run services describe mpesa-express-mcp `
  --region us-central1 `
  --format='value(status.url)'
```

## After Deployment

1. ✅ Note your service URL from deployment output
2. ✅ Test endpoints (health, MCP methods)
3. ✅ Monitor logs in Cloud Logging
4. ✅ Check metrics in Cloud Monitoring
5. ✅ Proceed to Lab 2 with service URL

---

**Need Help?**
- [Google Cloud Run Docs](https://cloud.google.com/run/docs)
- [gcloud CLI Reference](https://cloud.google.com/cli/docs)
- [DEPLOY.md](./DEPLOY.md) in your project
