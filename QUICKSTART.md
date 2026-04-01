# Quick Start Guide - MPESA Express MCP Lab 1

## 🎯 What You Have

A production-ready MPESA Express MCP server that:
- ✅ Handles STK Push (Express Checkout) transactions
- ✅ Persists transactions to Firestore
- ✅ Provides secure OAuth2/API Key authentication
- ✅ Integrates with Google Cloud Run
- ✅ Ready for Apigee edge deployment
- ✅ Includes comprehensive logging and monitoring

## 📋 Prerequisites

- Google Cloud Project with billing enabled (decodefour - ✓)
- MPESA credentials configured (✓)
- gcloud CLI installed and authenticated
- Docker installed locally

## 🚀 30-Second Deployment

```bash
# 1. Set credentials
export GCP_PROJECT_ID=decodefour
export MPESA_CONSUMER_KEY=3fGLbqtM3qvBIvTtGLgTsL7FVO1puYkELJx6041CLPvtspiy
export MPESA_CONSUMER_SECRET=eoALGKCDWptj1BiPEkw5oAxh5B3I9AxVmA6HYRkadcDv4APGv7NBGuV9K78ghOtg

# 2. Run the automated deployment
chmod +x deploy/deploy-all.sh
./deploy/deploy-all.sh
```

That's it! The script will handle everything.

## 🧪 Test the Service

```bash
# Get service URL
SERVICE_URL=$(gcloud run services describe mpesa-express-mcp \
  --platform=managed \
  --region=us-central1 \
  --format='value(status.url)')

# Test health endpoint
curl $SERVICE_URL/health

# Test MCP endpoint
curl -X POST $SERVICE_URL/rpc \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-32-character-api-key-here" \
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

## 📂 Project Structure at a Glance

```
decode/
├── src/                    # TypeScript source code
│   ├── config/            # Configuration management
│   ├── mcp/               # MCP server implementation
│   ├── services/          # MPESA, Firestore, Monitoring
│   ├── middleware/        # Authentication
│   ├── utils/             # Helpers (Logger, Base64)
│   └── types/             # TypeScript interfaces
├── deploy/                # Deployment scripts
├── apigee/                # Apigee proxy configuration
├── .env                   # Runtime environment variables
├── .env.example           # Template for environment variables
├── Dockerfile             # Container image definition
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript configuration
├── README.md              # Full documentation
├── DEPLOY.md              # Deployment guide
└── SECURITY.md            # Security best practices
```

## 🔐 Security Considerations

### API Key Setup

1. Generate a secure API key (32+ characters):
   ```bash
   openssl rand -hex 32
   ```

2. Store in Secret Manager (recommended):
   ```bash
   echo -n "your-api-key" | gcloud secrets create api-key-prod --data-file=-
   ```

3. Update Cloud Run to use it:
   ```bash
   gcloud run services update mpesa-express-mcp \
     --set-env-vars API_KEY_HEADER_NAME=X-API-Key
   ```

### Credential Storage

All MPESA credentials should be stored in Google Secret Manager:

```bash
# Create secrets
echo -n "your-passkey" | gcloud secrets create mpesa-passkey --data-file=-
echo -n "your-initiator-password" | gcloud secrets create mpesa-initiator-password --data-file=-

# Grant service account access
gcloud secrets add-iam-policy-binding mpesa-passkey \
  --member=serviceAccount:mpesa-express-mcp-sa@decodefour.iam.gserviceaccount.com \
  --role=roles/secretmanager.secretAccessor
```

## 📊 Monitoring Dashboard

View your service's performance:

```bash
# Create monitoring dashboard
gcloud monitoring dashboards create --config-from-file=deploy/monitoring-dashboard.json

# View logs in real-time
gcloud logging read "resource.type=cloud_run_revision" \
  --tail \
  --format json
```

## 🔄 Typical Request Flow

```
Client Request
    ↓
[Apigee or Direct to Cloud Run]
    ↓
Authentication Middleware
    ↓
MCP Server Routes to Method
    ↓
MPESA Service (calls Safaricom API)
    ↓
Firestore Service (persists transaction)
    ↓
Response to Client
    ↓
Monitoring Service (logs metrics)
```

## 📡 MCP Methods Available

### 1. `mpesa.stk_push` - Initiate Payment

Initiates STK Push for customer payment.

**Request:**
```json
{
  "method": "mpesa.stk_push",
  "params": {
    "phoneNumber": "254712345678",
    "amount": 100,
    "accountReference": "ACC001",
    "transactionDesc": "Payment description",
    "callbackUrl": "https://yoursite.com/callback"
  }
}
```

**Response:**
```json
{
  "resultCode": "0",
  "resultDescription": "Success",
  "data": {
    "transactionId": "unique-id",
    "checkoutRequestID": "ws_CO_...",
    "customerMessage": "Enter PIN to complete"
  }
}
```

### 2. `mpesa.query_status` - Check Transaction Status

Check the status of a submitted STK Push.

**Request:**
```json
{
  "method": "mpesa.query_status",
  "params": {
    "checkoutRequestID": "ws_CO_..."
  }
}
```

### 3. `mpesa.get_transaction` - Retrieve Transaction Details

Get full transaction details from Firestore.

**Request:**
```json
{
  "method": "mpesa.get_transaction",
  "params": {
    "transactionId": "unique-id"
  }
}
```

### 4. `health` - Service Health Check

Get service status.

```bash
curl https://service-url/health
```

## 🛠️ Local Development

### Setup

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your credentials

# Build TypeScript
npm run build
```

### Running Locally

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

### Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run linter
npm run lint

# Format code
npm run format
```

## 📚 Documentation

- **[README.md](./README.md)** - Complete architecture and API documentation
- **[DEPLOY.md](./DEPLOY.md)** - Detailed deployment instructions
- **[SECURITY.md](./SECURITY.md)** - Security guidelines and best practices
- **[.env.example](./.env.example)** - All environment variables

## 🔗 Next: Lab 2 - Build the Agent

Once Lab 1 is deployed:

1. Note your service URL:
   ```bash
   gcloud run services describe mpesa-express-mcp \
     --platform=managed \
     --region=us-central1 \
     --format='value(status.url)'
   ```

2. Proceed to Lab 2 to build a Google ADK agent that calls this service

3. Validate end-to-end workflow

## 🆘 Troubleshooting

### Service won't deploy
```bash
# Check project is set correctly
gcloud config get-value project

# View build logs
gcloud builds log -follow --stream
```

### Authentication errors
```bash
# Verify API key format
echo -n "key-here" | wc -c  # Should be 32+

# Check service account permissions
gcloud projects get-iam-policy decodefour
```

### MPESA API errors
- Verify credentials: `cat .env | grep MPESA`
- Check sandbox mode: Ensure `MPESA_ENVIRONMENT=sandbox`
- Review MPESA docs: https://developer.safaricom.co.ke

### No logs visible
```bash
# Check logs filter
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=mpesa-express-mcp" --limit 50

# Enable Cloud Logging API if needed
gcloud services enable logging.googleapis.com
```

## 📞 Support Resources

- MCP Spec: https://modelcontextprotocol.io
- Cloud Run: https://cloud.google.com/run/docs
- Safaricom API: https://developer.safaricom.co.ke
- Google Cloud: https://cloud.google.com/support

## ✅ Deployment Checklist

- [ ] GCP project created and configured
- [ ] MPESA credentials obtained
- [ ] .env file configured with credentials
- [ ] Service deployed to Cloud Run
- [ ] Health endpoint responding
- [ ] Firestore database created
- [ ] Monitoring dashboard visible
- [ ] Logs appearing in Cloud Logging
- [ ] Ready to proceed with Lab 2

---

**Congratulations! Lab 1 is complete. Your MPESA Express MCP server is live and ready for Lab 2.**
