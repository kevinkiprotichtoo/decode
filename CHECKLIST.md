# Lab 1: Deployment Checklist

Use this checklist to track your Lab 1 deployment progress.

## Pre-Deployment Setup

- [ ] Google Cloud Project created: `decodefour`
- [ ] Project Number noted: `551575117802`
- [ ] gcloud CLI installed and authenticated
- [ ] Docker installed locally
- [ ] Git repository initialized
- [ ] MPESA Consumer Key: `3fGLbqtM3qvBIvTtGLgTsL7FVO1puYkELJx6041CLPvtspiy`
- [ ] MPESA Consumer Secret: `eoALGKCDWptj1BiPEkw5oAxh5B3I9AxVmA6HYRkadcDv4APGv7NBGuV9K78ghOtg`

## Project Code Setup

- [ ] Source code downloaded/cloned
- [ ] Dependencies installed: `npm install`
- [ ] TypeScript compiles: `npm run build`
- [ ] ESLint passes: `npm run lint`
- [ ] Tests pass: `npm test`
- [ ] Local server runs: `npm run dev` (should start on :8080)

## Environment Configuration

- [ ] `.env` file created and configured with credentials
- [ ] GCP_PROJECT_ID set to `decodefour`
- [ ] MPESA credentials verified in `.env`
- [ ] All required environment variables set
- [ ] Secrets will be in `.gitignore`

## Google Cloud Preparation

- [ ] Set project: `gcloud config set project decodefour`
- [ ] APIs enabled:
  - [ ] Cloud Run: `gcloud services enable run.googleapis.com`
  - [ ] Artifact Registry: `gcloud services enable artifactregistry.googleapis.com`
  - [ ] Firestore: `gcloud services enable firestore.googleapis.com`
  - [ ] Cloud Logging: `gcloud services enable logging.googleapis.com`
  - [ ] Cloud Monitoring: `gcloud services enable monitoring.googleapis.com`
  - [ ] Secret Manager: `gcloud services enable secretmanager.googleapis.com`

## Docker & Registry

- [ ] Docker image builds locally: `docker build -t mpesa-express-mcp:latest .`
- [ ] Local image test: `docker run -p 8080:8080 mpesa-express-mcp:latest`
- [ ] Service responds to health check
- [ ] Artifact Registry repository created: `mpesa-express-mcp-repo`
- [ ] Docker auth configured: `gcloud auth configure-docker`

## Deployment

### Option A: Automated Deployment (Recommended)

- [ ] Run deployment script: `./deploy/deploy-all.sh`
- [ ] Script completes successfully
- [ ] Service deployed to Cloud Run
- [ ] Service URL obtained and noted

### Option B: Manual Deployment

- [ ] Service account created: `mpesa-express-mcp-sa`
- [ ] IAM roles assigned:
  - [ ] roles/datastore.user (Firestore)
  - [ ] roles/logging.logWriter (Cloud Logging)
  - [ ] roles/monitoring.metricWriter (Cloud Monitoring)
  - [ ] roles/secretmanager.secretAccessor (Secrets)
- [ ] Docker image pushed to Artifact Registry
- [ ] Cloud Run deployment succeeded
- [ ] Service health check passing

## Post-Deployment Verification

- [ ] Cloud Run service is active and deployed
- [ ] Service URL obtained from deployment
- [ ] Health endpoint responds:
  ```bash
  curl $SERVICE_URL/health
  ```
- [ ] Response includes status: "ok"

## Security & Secrets

- [ ] MPESA credentials stored in Secret Manager:
  ```bash
  echo -n "value" | gcloud secrets create name --data-file=-
  ```
- [ ] Service account has access to secrets
- [ ] No credentials in `.env` example file
- [ ] `.env` file added to `.gitignore`

## Database Setup

- [ ] Firestore database created
- [ ] Database location: us-central1
- [ ] Collection `mpesa_transactions` accessible
- [ ] Service account has Firestore permissions

## Monitoring & Logging

- [ ] Cloud Logging enabled
- [ ] Cloud Monitoring enabled
- [ ] Monitoring dashboard created:
  ```bash
  gcloud monitoring dashboards create --config-from-file=deploy/monitoring-dashboard.json
  ```
- [ ] Logs visible in Cloud Console
- [ ] Custom metrics tracked

## API Gateway (Apigee)

- [ ] Apigee organization accessible
- [ ] API proxy policies created
- [ ] Cloud Run backend URL configured in proxy
- [ ] CORS policies configured
- [ ] Rate limiting policies deployed
- [ ] OAuth2 policies deployed (optional)

## Testing

### Health Endpoint

```bash
curl $SERVICE_URL/health
# Expected: {"status":"ok","timestamp":"...","version":"1.0.0"}
```

- [ ] Returns 200 status code
- [ ] Includes version number

### MCP Endpoint - STK Push

```bash
curl -X POST $SERVICE_URL/rpc \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-test-key" \
  -d '{...stk_push_request...}'
```

- [ ] Returns 200 status code
- [ ] Response includes resultCode
- [ ] Response includes checkoutRequestID
- [ ] Transaction saved to Firestore

### MCP Endpoint - Query Status

- [ ] Query endpoint accessible
- [ ] Returns transaction status
- [ ] Status query works with checkoutRequestID

### MCP Endpoint - Get Transaction

- [ ] Get transaction endpoint works
- [ ] Returns full transaction details
- [ ] Data matches Firestore records

### Error Handling

- [ ] Invalid phone number rejected
- [ ] Invalid amount rejected
- [ ] Missing parameters rejected with error
- [ ] Unauthenticated requests rejected (401)
- [ ] Unauthorized requests rejected (403)

## Documentation

- [ ] README.md reviewed and complete
- [ ] DEPLOY.md reviewed
- [ ] SECURITY.md reviewed
- [ ] QUICKSTART.md reviewed
- [ ] Code comments added where needed
- [ ] API documentation updated

## CI/CD Pipeline

- [ ] GitHub repository initialized
- [ ] `.github/workflows/deploy.yml` configured
- [ ] Secrets configured in GitHub:
  - [ ] WIF_PROVIDER
  - [ ] WIF_SERVICE_ACCOUNT
- [ ] Test Push to main branch to verify CI/CD

## Monitoring Setup

- [ ] Request rate tracking configured
- [ ] Error rate alerting configured
- [ ] Latency monitoring configured
- [ ] Transaction volume metrics configured
- [ ] Dashboard accessible and updated

## Final Validation

- [ ] Service responds to multiple requests
- [ ] Transaction data persists in Firestore
- [ ] Logs appear in Cloud Logging
- [ ] Metrics appear in Cloud Monitoring
- [ ] All endpoints working as documented

## Ready for Lab 2

- [ ] Lab 1 fully deployed and tested
- [ ] Service URL documented and shared
- [ ] API credentials ready for Lab 2
- [ ] All documentation reviewed
- [ ] Team ready to proceed to Lab 2

## Notes & Issues

Use this space to track any issues or notes:

```
- Issue: [Description]
  Resolution: [How it was resolved]

- Issue: [Description]
  Resolution: [How it was resolved]
```

## Lab 1 Sign-Off

- [ ] Lab 1 deployment complete
- [ ] All tests passing
- [ ] Documentation complete
- [ ] Ready to begin Lab 2
- [ ] Date completed: _______________

---

## Quick Command Reference

### Essential Commands

```bash
# Set project
gcloud config set project decodefour

# View service
gcloud run services describe mpesa-express-mcp --region us-central1

# View logs
gcloud logging read "resource.type=cloud_run_revision" --limit 50

# View metrics
gcloud monitoring time-series list --filter='metric.type=custom.googleapis.com/mpesa_express_mcp/*'

# Update service
gcloud run deploy mpesa-express-mcp --image=gcr.io/decodefour/mpesa-express-mcp:latest

# Delete service
gcloud run services delete mpesa-express-mcp --region us-central1
```

### Helper Functions (Add to .bashrc/.zshrc)

```bash
# Get service URL
mpesa_url() {
  gcloud run services describe mpesa-express-mcp --region us-central1 --format='value(status.url)'
}

# Test health
mpesa_health() {
  curl $(mpesa_url)/health
}

# View recent logs
mpesa_logs() {
  gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=mpesa-express-mcp" --limit 20 --format json
}
```

---

**Lab 1 Status**: Ready for Deployment  
**Last Updated**: January 15, 2024  
**Next**: Lab 2 - Build Google ADK Agent
