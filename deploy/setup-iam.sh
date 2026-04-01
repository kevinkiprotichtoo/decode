#!/bin/bash

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
PROJECT_ID="${GCP_PROJECT_ID}"
SERVICE_ACCOUNT_NAME="mpesa-express-mcp-sa"
REGION="${REGION:-us-central1}"

if [ -z "$PROJECT_ID" ]; then
  echo -e "${RED}Error: GCP_PROJECT_ID environment variable is not set${NC}"
  exit 1
fi

echo -e "${YELLOW}Setting up IAM for MPESA Express MCP server...${NC}"
echo "Project ID: $PROJECT_ID"
echo "Service Account: $SERVICE_ACCOUNT_NAME"

# Create service account
echo -e "\n${YELLOW}Creating service account...${NC}"
gcloud iam service-accounts create "$SERVICE_ACCOUNT_NAME" \
  --display-name="MPESA Express MCP Service Account" \
  --project="$PROJECT_ID"

if [ $? -eq 0 ]; then
  echo -e "${GREEN}Service account created${NC}"
else
  echo -e "${YELLOW}Service account may already exist, continuing...${NC}"
fi

# Grant Firestore permissions
echo -e "\n${YELLOW}Granting Firestore permissions...${NC}"
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:$SERVICE_ACCOUNT_NAME@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/datastore.user"

# Grant Cloud Logging permissions
echo -e "\n${YELLOW}Granting Cloud Logging permissions...${NC}"
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:$SERVICE_ACCOUNT_NAME@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/logging.logWriter"

# Grant Cloud Monitoring permissions
echo -e "\n${YELLOW}Granting Cloud Monitoring permissions...${NC}"
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:$SERVICE_ACCOUNT_NAME@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/monitoring.metricWriter"

# Grant Secret Manager permissions
echo -e "\n${YELLOW}Granting Secret Manager permissions...${NC}"
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:$SERVICE_ACCOUNT_NAME@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

echo -e "\n${GREEN}IAM setup completed${NC}"
echo -e "Service Account Email: ${GREEN}$SERVICE_ACCOUNT_NAME@$PROJECT_ID.iam.gserviceaccount.com${NC}"
