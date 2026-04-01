# MPESA Express MCP Server - Quick Deploy Guide

## Prerequisites Checklist

- [ ] Google Cloud Project created (decodefour)
- [ ] gcloud CLI installed and authenticated
- [ ] Docker installed
- [ ] MPESA credentials obtained:
  - [ ] Consumer Key: `3fGLbqtM3qvBIvTtGLgTsL7FVO1puYkELJx6041CLPvtspiy`
  - [ ] Consumer Secret: `eoALGKCDWptj1BiPEkw5oAxh5B3I9AxVmA6HYRkadcDv4APGv7NBGuV9K78ghOtg`
  - [ ] Shortcode
  - [ ] Passkey
  - [ ] Initiator credentials

## Environment Setup

### 1. Configure gcloud

```bash
# Set project
gcloud config set project decodefour

# Authenticate if needed
gcloud auth login
```

### 2. Enable Required APIs

```bash
gcloud services enable \
  run.googleapis.com \
  containerregistry.googleapis.com \
  firestore.googleapis.com \
  logging.googleapis.com \
  monitoring.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com
```

### 3. Store Credentials in Secret Manager

```bash
# Safely store MPESA credentials
echo -n "eoALGKCDWptj1BiPEkw5oAxh5B3I9AxVmA6HYRkadcDv4APGv7NBGuV9K78ghOtg" | \
  gcloud secrets create mpesa-consumer-secret --data-file=-

echo -n "your-passkey" | \
  gcloud secrets create mpesa-passkey --data-file=-

echo -n "your-initiator-password" | \
  gcloud secrets create mpesa-initiator-password --data-file=-
```

### 4. Update Environment Variables

Edit `.env` with your values:

```bash
MPESA_ENVIRONMENT=sandbox  # or production
MPESA_SHORTCODE=174379     # Update with yours
MPESA_PASSKEY=...          # Update with yours
```

## Deployment Options

### Option A: Automated Full Deployment (Recommended)

```bash
chmod +x deploy/deploy-all.sh
./deploy/deploy-all.sh
```

This script will:
- Set project configuration
- Enable all required APIs
- Create service accounts
- Configure IAM roles
- Build Docker image
- Deploy to Cloud Run
- Display service URL

### Option B: Manual Deployment Steps

#### Step 1: Build Locally

```bash
npm install
npm run build
```

#### Step 2: Build Docker Image

```bash
docker build -t mpesa-express-mcp:latest .
```

#### Step 3: Test Locally

```bash
docker run -p 8080:8080 \
  -e GCP_PROJECT_ID=decodefour \
  -e NODE_ENV=development \
  mpesa-express-mcp:latest
```

#### Step 4: Push to Container Registry

```bash
# Option 1: Google Container Registry (deprecated but simple)
gcloud builds submit . \
  --tag gcr.io/decodefour/mpesa-express-mcp:latest

# Option 2: Artifact Registry (recommended)
gcloud builds submit . \
  --tag us-central1-docker.pkg.dev/decodefour/mpesa-express-mcp-repo/mpesa-express-mcp:latest
```

#### Step 5: Deploy to Cloud Run

```bash
gcloud run deploy mpesa-express-mcp \
  --image gcr.io/decodefour/mpesa-express-mcp:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 512Mi \
  --cpu 1 \
  --set-env-vars "GCP_PROJECT_ID=decodefour,NODE_ENV=production" \
  --service-account mpesa-express-mcp-sa@decodefour.iam.gserviceaccount.com
```

## Verification

### Test Health Endpoint

```bash
SERVICE_URL=$(gcloud run services describe mpesa-express-mcp \
  --platform managed \
  --region us-central1 \
  --format='value(status.url)')

curl $SERVICE_URL/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00Z",
  "version": "1.0.0"
}
```

### View Logs

```bash
gcloud logging read \
  "resource.type=cloud_run_revision AND resource.labels.service_name=mpesa-express-mcp" \
  --limit 50 \
  --format json
```

### View Monitoring Dashboard

```bash
gcloud monitoring dashboards create \
  --config-from-file=deploy/monitoring-dashboard.json
```

## Test MCP Endpoint

```bash
# Get service URL
SERVICE_URL=$(gcloud run services describe mpesa-express-mcp \
  --platform managed \
  --region us-central1 \
  --format='value(status.url)')

# Test STK Push
curl -X POST $SERVICE_URL/rpc \
  -H "Content-Type: application/json" \
  -H "X-API-Key: test-key-12345678901234567890" \
  -d '{
    "method": "mpesa.stk_push",
    "params": {
      "phoneNumber": "254712345678",
      "amount": 100,
      "accountReference": "ACC001",
      "transactionDesc": "Test payment",
      "callbackUrl": "https://example.com/callback"
    }
  }'
```

## Security Configuration

### 1. Create API Keys

```bash
# Create custom API keys in Cloud Console or via CLI
# Store in Secret Manager
gcloud secrets create api-key-prod --data-file=api-key.txt
```

### 2. Set Up OAuth2 (Optional)

```bash
# Configure OAuth2 with Google Identity
# Update OAUTH2_AUDIENCE in .env
OAUTH2_AUDIENCE=https://mpesa-express-mcp.decodefour.example.com
```

### 3. Enable IAM-based Authentication

```bash
# Remove --allow-unauthenticated from Cloud Run deployment
gcloud run deploy mpesa-express-mcp \
  --image gcr.io/decodefour/mpesa-express-mcp:latest \
  --no-allow-unauthenticated \
  ...
```

### 4. Set Up Firewall Rules (Optional)

```bash
# Restrict access to specific IPs/networks
gcloud compute security-policies create mpesa-express-mcp-policy
gcloud compute security-policies rules create 100 \
  --action "deny-403" \
  --security-policy mpesa-express-mcp-policy
```

## Apigee Integration

### 1. Update Proxy Target URL

Edit `apigee/targets/CloudRunBackend.xml`:

```xml
<URL>https://mpesa-express-mcp-xxxxx-uc.a.run.app</URL>
```

Replace `xxxxx` with your service's actual URL.

### 2. Deploy to Apigee

```bash
# Package the proxy
cd apigee
zip -r mpesa-express-mcp-proxy.zip apiproxy/

# Deploy using Apigee management API
curl -X POST https://api.enterprise.apigee.com/v1/organizations/{org-name}/apis \
  -u email:password \
  -F file=@mpesa-express-mcp-proxy.zip
```

## Troubleshooting

### Issue: "Permission denied" deploying to Cloud Run

**Solution:**
```bash
# Ensure project is set correctly
gcloud config set project decodefour

# Check service account permissions
gcloud projects get-iam-policy decodefour \
  --flatten="bindings[].members" \
  --filter="bindings.members:serviceAccount:mpesa-express-mcp-sa@decodefour.iam.gserviceaccount.com"
```

### Issue: MPESA authentication fails

**Solution:**
- Verify credentials in `.env` are correct
- Check if using sandbox vs production
- Ensure timestamp generation is correct
- Verify Base64 encoding of credentials

### Issue: Firestore not initialized

**Solution:**
```bash
# Create Firestore database
gcloud firestore databases create --region=us-central1

# Verify collection exists
gcloud firestore collections list
```

### Issue: High latency/timeouts

**Solution:**
```bash
# Increase Cloud Run memory and CPU
gcloud run services update mpesa-express-mcp \
  --memory 1Gi \
  --cpu 2 \
  --region us-central1

# Check for connection pooling issues in logs
gcloud logging read resource.type=cloud_run_revision --limit 100
```

## Monitoring

### Set Up Alerts

```bash
# High error rate alert
gcloud alpha monitoring policies create \
  --notification-channels $CHANNEL_ID \
  --display-name "MPESA Express - High Error Rate" \
  --condition-display-name "Error Rate > 5%" \
  --condition-threshold-value 0.05
```

### Custom Metrics

The server automatically writes:
- `custom.googleapis.com/mpesa_express_mcp/request` - Request latency
- `custom.googleapis.com/mpesa_express_mcp/api_error` - API errors
- `custom.googleapis.com/mpesa_express_mcp/transaction` - Transaction volume

## Next Steps

1. **Complete Lab 2**: Build and deploy the Google ADK agent
2. **Set Up CI/CD**: Configure GitHub Actions for automated deployments
3. **Configure Custom Domain**: Use Cloud Load Balancer with custom DNS
4. **Enable VPC**: Configure VPC Service Controls for network isolation
5. **Backup Strategy**: Set up Firestore backup policies

## Support Resources

- [Lab 1 README](../README.md)
- [MCP Specification](https://modelcontextprotocol.io)
- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [Safaricom MPESA API](https://developer.safaricom.co.ke)
