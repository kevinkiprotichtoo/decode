#!/bin/bash

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
SERVICE_NAME="${SERVICE_NAME:-mpesa-express-mcp}"
REGION="${REGION:-us-central1}"
PROJECT_ID="${GCP_PROJECT_ID}"

if [ -z "$PROJECT_ID" ]; then
  echo -e "${RED}Error: GCP_PROJECT_ID environment variable is not set${NC}"
  exit 1
fi

echo -e "${YELLOW}Preparing to deploy MPESA Express MCP server to Cloud Run...${NC}"
echo "Project ID: $PROJECT_ID"
echo "Service Name: $SERVICE_NAME"
echo "Region: $REGION"

# Build the Docker image
echo -e "\n${YELLOW}Building Docker image...${NC}"
docker build -t "gcr.io/$PROJECT_ID/$SERVICE_NAME:latest" .

if [ $? -ne 0 ]; then
  echo -e "${RED}Docker build failed${NC}"
  exit 1
fi

echo -e "${GREEN}Docker build successful${NC}"

# Configure Docker authentication
echo -e "\n${YELLOW}Configuring Docker authentication...${NC}"
gcloud auth configure-docker

# Push the image to Google Container Registry
echo -e "\n${YELLOW}Pushing image to Container Registry...${NC}"
docker push "gcr.io/$PROJECT_ID/$SERVICE_NAME:latest"

if [ $? -ne 0 ]; then
  echo -e "${RED}Docker push failed${NC}"
  exit 1
fi

echo -e "${GREEN}Image pushed successfully${NC}"

# Deploy to Cloud Run
echo -e "\n${YELLOW}Deploying to Cloud Run...${NC}"
gcloud run deploy "$SERVICE_NAME" \
  --image "gcr.io/$PROJECT_ID/$SERVICE_NAME:latest" \
  --platform managed \
  --region "$REGION" \
  --allow-unauthenticated \
  --set-env-vars "GCP_PROJECT_ID=$PROJECT_ID" \
  --memory 512Mi \
  --cpu 1 \
  --timeout 300 \
  --project "$PROJECT_ID" \
  --port 8080

if [ $? -ne 0 ]; then
  echo -e "${RED}Cloud Run deployment failed${NC}"
  exit 1
fi

echo -e "${GREEN}Deployment successful${NC}"

# Get the service URL
echo -e "\n${YELLOW}Retrieving service URL...${NC}"
SERVICE_URL=$(gcloud run services describe "$SERVICE_NAME" --platform managed --region "$REGION" --project "$PROJECT_ID" --format='value(status.url)')

echo -e "${GREEN}Service deployed successfully!${NC}"
echo -e "Service URL: ${GREEN}$SERVICE_URL${NC}"
echo -e "\nTest the health endpoint:"
echo -e "  ${YELLOW}curl $SERVICE_URL/health${NC}"
