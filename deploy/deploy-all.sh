#!/bin/bash

# DECODE Lab 1: Deploy MPESA Express MCP Server
# This script automates the full deployment process

set -e

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ID="decodefour"
PROJECT_NUMBER="551575117802"
SERVICE_NAME="mpesa-express-mcp"
REGION="us-central1"
REPOSITORY="mpesa-express-mcp-repo"
IMAGE_NAME="$SERVICE_NAME"

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   DECODE Lab 1: MPESA Express MCP Server Deployment      ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"

# Step 1: Set project
echo -e "\n${YELLOW}[Step 1/8] Setting GCP project...${NC}"
gcloud config set project $PROJECT_ID
echo -e "${GREEN}✓ Project set to: $PROJECT_ID${NC}"

# Step 2: Enable required APIs
echo -e "\n${YELLOW}[Step 2/8] Enabling required Google Cloud APIs...${NC}"
gcloud services enable \
  run.googleapis.com \
  containerregistry.googleapis.com \
  firestore.googleapis.com \
  logging.googleapis.com \
  monitoring.googleapis.com \
  servicenetworking.googleapis.com \
  secretmanager.googleapis.com \
  iam.googleapis.com
echo -e "${GREEN}✓ APIs enabled${NC}"

# Step 3: Create service account
echo -e "\n${YELLOW}[Step 3/8] Creating service account...${NC}"
SERVICE_ACCOUNT_EMAIL="$SERVICE_NAME-sa@$PROJECT_ID.iam.gserviceaccount.com"

if gcloud iam service-accounts describe $SERVICE_ACCOUNT_EMAIL --project=$PROJECT_ID >/dev/null 2>&1; then
  echo -e "${YELLOW}⚠ Service account already exists${NC}"
else
  gcloud iam service-accounts create $SERVICE_NAME-sa \
    --display-name="MPESA Express MCP Service Account" \
    --project=$PROJECT_ID
  echo -e "${GREEN}✓ Service account created${NC}"
fi

# Step 4: Grant IAM roles
echo -e "\n${YELLOW}[Step 4/8] Configuring IAM roles...${NC}"

ROLES=(
  "roles/datastore.user"
  "roles/logging.logWriter"
  "roles/monitoring.metricWriter"
  "roles/secretmanager.secretAccessor"
  "roles/artifactregistry.writer"
)

for role in "${ROLES[@]}"; do
  gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" \
    --role="$role" \
    --condition=None \
    --quiet
done

echo -e "${GREEN}✓ IAM roles configured${NC}"

# Step 5: Create Artifact Registry repository
echo -e "\n${YELLOW}[Step 5/8] Setting up container registry...${NC}"

if gcloud artifacts repositories describe $REPOSITORY \
  --location=$REGION \
  --project=$PROJECT_ID >/dev/null 2>&1; then
  echo -e "${YELLOW}⚠ Repository already exists${NC}"
else
  gcloud artifacts repositories create $REPOSITORY \
    --repository-format=docker \
    --location=$REGION \
    --project=$PROJECT_ID
  echo -e "${GREEN}✓ Artifact Registry repository created${NC}"
fi

# Step 6: Build and push Docker image
echo -e "\n${YELLOW}[Step 6/8] Building and pushing Docker image...${NC}"

# Configure Docker authentication
gcloud auth configure-docker ${REGION}-docker.pkg.dev --quiet

# Build image using Cloud Build
IMAGE_TAG="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPOSITORY}/${IMAGE_NAME}:latest"

gcloud builds submit . \
  --tag=$IMAGE_TAG \
  --project=$PROJECT_ID \
  --timeout=1800s

echo -e "${GREEN}✓ Docker image built and pushed: $IMAGE_TAG${NC}"

# Step 7: Deploy to Cloud Run
echo -e "\n${YELLOW}[Step 7/8] Deploying to Cloud Run...${NC}"

gcloud run deploy $SERVICE_NAME \
  --image=$IMAGE_TAG \
  --platform=managed \
  --region=$REGION \
  --allow-unauthenticated \
  --service-account=$SERVICE_ACCOUNT_EMAIL \
  --memory=512Mi \
  --cpu=1 \
  --timeout=300 \
  --set-env-vars="GCP_PROJECT_ID=$PROJECT_ID,NODE_ENV=production,LOG_LEVEL=info" \
  --port=8080 \
  --project=$PROJECT_ID

echo -e "${GREEN}✓ Service deployed to Cloud Run${NC}"

# Step 8: Get and display service URL
echo -e "\n${YELLOW}[Step 8/8] Retrieving service information...${NC}"

SERVICE_URL=$(gcloud run services describe $SERVICE_NAME \
  --platform=managed \
  --region=$REGION \
  --project=$PROJECT_ID \
  --format='value(status.url)')

echo -e "\n${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║          Deployment Completed Successfully!              ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"

echo -e "\n${GREEN}Service Details:${NC}"
echo -e "  Service Name:     ${GREEN}$SERVICE_NAME${NC}"
echo -e "  Project ID:       ${GREEN}$PROJECT_ID${NC}"
echo -e "  Region:           ${GREEN}$REGION${NC}"
echo -e "  Service Account:  ${GREEN}$SERVICE_ACCOUNT_EMAIL${NC}"
echo -e "  Image:            ${GREEN}$IMAGE_TAG${NC}"
echo -e "  Service URL:      ${GREEN}$SERVICE_URL${NC}"

echo -e "\n${YELLOW}Next Steps:${NC}"
echo -e "  1. Test the service:"
echo -e "     ${BLUE}curl $SERVICE_URL/health${NC}"
echo -e ""
echo -e "  2. View logs:"
echo -e "     ${BLUE}gcloud logging read \"resource.type=cloud_run_revision AND resource.labels.service_name=$SERVICE_NAME\" --limit 50 --format json${NC}"
echo -e ""
echo -e "  3. Set up Firestore (if not already done):"
echo -e "     ${BLUE}gcloud firestore databases create --region=us-central1${NC}"
echo -e ""
echo -e "  4. Deploy to Apigee (next step):"
echo -e "     Update ${BLUE}apigee/targets/CloudRunBackend.xml${NC} with your service URL"
echo -e ""

echo -e "${YELLOW}Store your secrets:${NC}"
echo -e "  ${BLUE}echo -n 'your-consumer-secret' | gcloud secrets create mpesa-consumer-secret --data-file=-${NC}"
echo -e "  ${BLUE}echo -n 'your-passkey' | gcloud secrets create mpesa-passkey --data-file=-${NC}"
echo -e "  ${BLUE}echo -n 'your-initiator-password' | gcloud secrets create mpesa-initiator-password --data-file=-${NC}"
