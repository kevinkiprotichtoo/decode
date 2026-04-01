# MPESA Express MCP Server - Lab 1

## Overview

Lab 1 deploys a secure MPESA Express MCP (Model Context Protocol) server on Google Cloud Run with an Apigee-ready edge API gateway. The server enables secure, authenticated access to MPESA Express (STK Push) checkout functionality through a standardized MCP interface.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Application                        │
└───────────────────────────┬─────────────────────────────────┘
                            │ (OAuth2/API Key)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│          Apigee API Gateway (Edge)                          │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ • Rate Limiting                                       │  │
│  │ • Authentication (OAuth2, API Key)                   │  │
│  │ • CORS Management                                    │  │
│  │ • Request/Response Transformation                    │  │
│  └───────────────────────────────────────────────────────┘  │
└───────────────────────────┬─────────────────────────────────┘
                            │ (Authenticated Requests)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│        Google Cloud Run (mpesa-express-mcp)                │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Express.js Server (Port 8080)                        │  │
│  │ ┌─────────────────────────────────────────────────┐  │  │
│  │ │ MCP Server                                      │  │  │
│  │ │ • /rpc - RPC endpoint for MCP calls            │  │  │
│  │ │ • /health - Health check                       │  │  │
│  │ │ • /readiness - Readiness probe                │  │  │
│  │ │ • /callback/stkpush - MPESA callbacks         │  │  │
│  │ └─────────────────────────────────────────────────┘  │  │
│  │                                                        │  │
│  │ Services:                                             │  │
│  │ • MPESAService - Safaricom API integration          │  │
│  │ • FirestoreService - Transaction storage            │  │
│  │ • AuthMiddleware - OAuth2/API Key verification      │  │
│  └───────────────────────────────────────────────────────┘  │
└───────────────────────────┬───────────────────┬──────────────┘
                            │                   │
        (MPESA API Calls)   │                   │ (Logging/Data)
                            ▼                   ▼
            ┌──────────────────────┐   ┌──────────────────┐
            │ Safaricom MPESA API  │   │ Google Cloud     │
            │ (STK Push, Query)    │   │ • Firestore      │
            │                      │   │ • Cloud Logging  │
            │                      │   │ • Cloud Monitor  │
            └──────────────────────┘   └──────────────────┘
```

## Prerequisites

- Google Cloud Platform (GCP) project with billing enabled
- gcloud CLI installed and configured
- Docker installed locally
- Node.js 18+ (for local development)
- Safaricom MPESA credentials:
  - Consumer Key
  - Consumer Secret
  - Shortcode
  - Passkey
  - Initiator credentials (for B2C operations)

## Quick Start

### 1. Set Environment Variables

```bash
export GCP_PROJECT_ID="your-project-id"
export REGION="us-central1"
export MPESA_CONSUMER_KEY="your-consumer-key"
export MPESA_CONSUMER_SECRET="your-consumer-secret"
export MPESA_SHORTCODE="174379"
export MPESA_PASSKEY="your-passkey"
export MPESA_INITIATOR_PASSWORD="your-initiator-password"
```

### 2. Set Up IAM and Service Account

```bash
chmod +x deploy/setup-iam.sh
./deploy/setup-iam.sh
```

This scripts:
- Creates a service account for Cloud Run
- Assigns necessary IAM roles:
  - Firestore access
  - Cloud Logging write permissions
  - Cloud Monitoring write permissions
  - Secret Manager access

### 3. Deploy to Cloud Run

```bash
chmod +x deploy/cloud-run-deploy.sh
./deploy/cloud-run-deploy.sh
```

This will:
- Build the Docker image
- Push to Google Container Registry
- Deploy to Cloud Run
- Display the service URL

### 4. Configure Secrets

Store MPESA credentials in Google Secret Manager:

```bash
echo -n "your-consumer-key" | gcloud secrets create mpesa-consumer-key --data-file=-
echo -n "your-consumer-secret" | gcloud secrets create mpesa-consumer-secret --data-file=-
echo -n "your-passkey" | gcloud secrets create mpesa-passkey --data-file=-
```

Update Cloud Run environment variables to reference these secrets.

### 5. Deploy Apigee Proxy (Optional)

```bash
# Update the Apigee proxy with your Cloud Run service URL
# Then deploy using Apigee management UI or CLI
apigee deployments deploy -d apigee/apiproxy.xml
```

## Development

### Local Setup

```bash
# Install dependencies
npm install

# Create .env file from example
cp .env.example .env
# Edit .env with your MPESA credentials

# Build TypeScript
npm run build

# Start development server
npm run dev
```

The server will start on `http://localhost:8080`

### Testing

```bash
# Health check
curl http://localhost:8080/health

# MCP endpoint
curl -X POST http://localhost:8080/rpc \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "method": "mpesa.stk_push",
    "params": {
      "phoneNumber": "254712345678",
      "amount": 100,
      "accountReference": "ACC001",
      "transactionDesc": "Payment for services",
      "callbackUrl": "https://your-callback-url.com/callback"
    }
  }'
```

## MCP Methods

### `mpesa.stk_push`

Initiates STK Push (Express Checkout).

**Parameters:**
- `phoneNumber` (string, required): Customer phone number (format: 254XXXXXXXXX)
- `amount` (number, required): Transaction amount in KES
- `accountReference` (string, required): Unique account reference
- `transactionDesc` (string, required): Transaction description
- `callbackUrl` (string, required): URL for status callbacks

**Response:**
```json
{
  "resultCode": "0",
  "resultDescription": "The service request has been accepted for processing",
  "data": {
    "transactionId": "uuid",
    "checkoutRequestID": "ws_CO_191220191020375f",
    "merchantRequestID": "16813-1590513-1",
    "customerMessage": "Enter you PIN on the prompt to complete this transaction"
  }
}
```

### `mpesa.query_status`

Query the status of an STK Push transaction.

**Parameters:**
- `checkoutRequestID` (string, required): Checkout Request ID from the STK Push response

**Response:**
```json
{
  "resultCode": "0",
  "resultDescription": "Success",
  "data": {
    "ResultCode": "0",
    "ResultDesc": "The service request is processed successfully.",
    "CheckoutRequestID": "ws_CO_191220191020375f",
    "MerchantRequestID": "16813-1590513-1",
    "Amount": "100",
    "MpesaReceiptNumber": "NLJ7RT61SQH",
    "TransactionDate": 20230330163944,
    "PhoneNumber": "254712345678"
  }
}
```

### `mpesa.get_transaction`

Retrieve transaction details from Firestore.

**Parameters:**
- `transactionId` (string, required): Transaction ID returned from stk_push

**Response:**
```json
{
  "resultCode": "0",
  "resultDescription": "Success",
  "data": {
    "id": "uuid",
    "phoneNumber": "254712345678",
    "amount": 100,
    "status": "completed",
    "merchantRequestID": "16813-1590513-1",
    "checkoutRequestID": "ws_CO_191220191020375f",
    "timestamp": "2023-03-30T16:39:44.000Z",
    "resultCode": "0",
    "resultDesc": "Success",
    "receiptNumber": "NLJ7RT61SQH"
  }
}
```

### `health`

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2023-03-30T16:39:44.000Z",
  "version": "1.0.0"
}
```

## Authentication

The server supports two authentication mechanisms:

### API Key

Include the API key in the `X-API-Key` header:

```bash
curl -H "X-API-Key: your-api-key-here" https://service.example.com/rpc
```

### OAuth 2.0

Include a Bearer token in the Authorization header:

```bash
curl -H "Authorization: Bearer your-access-token" https://service.example.com/rpc
```

## Apigee Integration

### Configuring the Apigee Proxy

1. **Update Proxy Configuration:**

   Replace `YOUR_PROJECT_ID` and Cloud Run service URL in:
   - `apigee/proxies/default.xml`
   - `apigee/targets/CloudRunBackend.xml`

2. **Deploy to Apigee:**

   ```bash
   gcloud apigee apis create --project-id=$GCP_PROJECT_ID \
     --api-name=mpesa-express-mcp \
     --archive-file=apigee/
   ```

3. **Test the Proxy:**

   ```bash
   curl https://api.example.com/mpesa-express-mcp/rpc \
     -H "Authorization: Bearer $TOKEN"
   ```

### Apigee Policies

The proxy includes policies for:

- **OAuth2**: Verifies JWT tokens from Google Cloud Identity
- **Rate Limiting**: 100 requests per 15 minutes per client
- **CORS**: Manages cross-origin requests
- **Logging**: Syslog integration for audit trails
- **Message Transformation**: Request/response handling

## Monitoring and Logging

### Cloud Logging

Logs are automatically sent to Google Cloud Logging. View logs:

```bash
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=mpesa-express-mcp" \
  --limit 50 \
  --format json
```

### Cloud Monitoring

Set up monitoring dashboards in Google Cloud Console:

```bash
gcloud monitoring dashboards create --config-from-file=deploy/monitoring-dashboard.json
```

### Metrics

The server exposes:
- Request count and latency
- Error rates
- MPESA API response times
- Database operation metrics

## Security Best Practices

1. **API Keys**: Use Strong, randomly generated keys (min 32 characters)
2. **OAuth2**: Integrate with Google Cloud Identity for token management
3. **TLS/SSL**: All communications encrypted end-to-end
4. **Firewall**: Restrict direct access to Cloud Run (use Apigee proxy)
5. **Secret Management**: Store MPESA credentials in Secret Manager
6. **Audit Logging**: Enable audit logs for compliance
7. **Rate Limiting**: Prevent abuse with Apigee policies
8. **Input Validation**: All inputs validated server-side

## Troubleshooting

### Service won't deploy

```bash
# Check build logs
gcloud builds log -follow

# Check deployment events
gcloud run revisions list --service mpesa-express-mcp
```

### Authentication errors

- Verify OAuth2 token validity: `gcloud auth print-access-token`
- Check API Key format in Secret Manager
- Ensure service account has required permissions

### MPESA API errors

- Verify consumer credentials in environment variables
- Check if using sandbox vs production environment
- Review API response codes in logs

### Firestore access issues

- Verify service account IAM roles
- Check Firestore indexes are created
- Monitor Firestore quota usage

## What's Next: Lab 2

In Lab 2, you'll:
1. Build a Google ADK (Anthropic Distributed Kit) agent
2. Configure the agent to call this MCP server securely
3. Deploy the agent on Google Cloud
4. Validate end-to-end agent-to-tool workflow

## Support and Resources

- [DECODE Builders - Main Documentation](https://decode.builders)
- [MCP Specification](https://modelcontextprotocol.io)
- [Google Cloud Run Documentation](https://cloud.google.com/run)
- [Apigee API Management](https://cloud.google.com/apigee)
- [Safaricom MPESA API](https://developer.safaricom.co.ke)

## License

Apache 2.0
