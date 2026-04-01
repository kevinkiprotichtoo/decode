<!-- GitHub Copilot Custom Instructions for MPESA Express MCP Server Lab -->

# DECODE Lab 1: MPESA Express MCP Server

## Project Overview

This is a secure MPESA Express MCP (Model Context Protocol) server deployment project for Google Cloud Run with Apigee integration. It enables authenticated access to MPESA Express (STK Push) payment functionality through a standardized MCP interface.

**Key Technologies:**
- TypeScript/Node.js with Express.js
- Google Cloud Run for serverless deployment
- Cloud Firestore for transaction persistence
- Google Cloud Logging and Monitoring
- Apigee for API management
- OAuth2 and API Key authentication

## Code Organization

```
src/
├── config/              # Configuration and environment setup
├── mcp/                 # MCP server implementation
├── services/            # Business logic services
│   ├── mpesaService.ts     # Safaricom MPESA API integration
│   ├── firestoreService.ts # Firestore database operations
│   └── monitoringService.ts # Cloud Logging/Monitoring
├── middleware/          # Express middleware
│   └── auth.ts            # Authentication/Authorization
├── utils/               # Utility functions
│   ├── logger.ts          # Structured logging
│   └── base64.ts          # Base64 encoding/decoding
├── types/               # TypeScript type definitions
└── index.ts            # Application entry point
```

## Coding Conventions

### TypeScript Standards

- **Strict Mode**: All files must comply with `strict: true`
- **Type Safety**: No `any` types without justification
- **Interfaces**: Use interfaces for object types, types for unions
- **Exports**: Use `export default` for single exports

### Error Handling

```typescript
// Always catch and log errors
try {
  await operation();
} catch (error) {
  logger.error('Operation failed:', error);
  throw error;
}
```

### Logging

```typescript
// Info level for business events
logger.info('STK Push initiated: %s', checkoutRequestID);

// Error level for failures
logger.error('MPESA API error:', error);

// Debug level for detailed information
logger.debug('Request headers: %j', req.headers);
```

### Async/Await

- Prefer `async/await` over Promise chains
- Always handle promise rejections
- Use `continueOnError` in non-critical operations

## MCP Methods

### Adding New MCP Methods

1. **Define Interface** in `src/types/index.ts`
2. **Implement Handler** in `src/mcp/server.ts`
3. **Add Route** to the switch statement in `handleRequest()`
4. **Document** in README.md

Example:
```typescript
case 'mpesa.new_method':
  return await this.handleNewMethod(request.params);

private async handleNewMethod(params: NewMethodRequest): Promise<MCPResponse> {
  // Implementation
}
```

## Security Guidelines

### Credentials

- Never hardcode credentials
- Use Google Secret Manager
- Never log sensitive data
- Validate all inputs server-side

### API Keys

```typescript
// Validate API key format (min 32 chars)
if (apiKey.length < 32) {
  return res.status(401).json({ error: 'Invalid API key' });
}
```

### MPESA Phone Numbers

```typescript
// Format to Safaricom standard: 254XXXXXXXXX
const formatted = phoneNumber
  .replace(/\D/g, '')
  .replace(/^0/, '254')
  .replace(/^/, '254');
```

## Testing

### Unit Tests

```typescript
// src/__tests__/services/mpesaService.test.ts
describe('MPESAService', () => {
  it('should format phone number correctly', () => {
    // Test implementation
  });
});

// Run tests
npm test
```

### Local Testing

```bash
# Build and run locally
npm run build
PORT=8080 npm start

# Test endpoint
curl http://localhost:8080/health
```

## Deployment

### Environment Variables

See `.env.example` and `DEPLOY.md` for complete list.

### Cloud Run Configuration

- Memory: 512Mi (configurable)
- CPU: 1 vCPU (configurable)
- Timeout: 300 seconds
- Port: 8080

### Monitoring

- Cloud Logging: Automatic integration
- Custom Metrics: Written to Cloud Monitoring
- Alerts: Configure in Cloud Console

## Common Tasks

### Adding a New Service

1. Create file: `src/services/newService.ts`
2. Implement class with constructor
3. Export as default
4. Import in `src/mcp/server.ts`

### Adding Authentication

- OAuth2: Already configured via `express-oauth2-jwt-bearer`
- API Keys: Configured in `src/middleware/auth.ts`
- Service Account: Update IAM roles via `deploy/setup-iam.sh`

### Debugging

```bash
# Enable debug logging
LOG_LEVEL=debug npm run dev

# View Cloud Run logs
gcloud logging read "resource.type=cloud_run_revision" --limit 50

# SSh into container (not possible on Cloud Run)
# Use Cloud Run exec for troubleshooting
gcloud run services describe mpesa-express-mcp
```

## Troubleshooting

### MPESA API Issues

- Check credentials in `.env`
- Verify sandbox vs production
- Review MPESA API documentation
- Check Firestore access

### Deployment Issues

- Verify project ID: `gcloud config get-value project`
- Check service account permissions
- Review Cloud Build logs
- Confirm APIs are enabled

## References

### Project Files

- [README.md](./README.md) - Full documentation
- [DEPLOY.md](./DEPLOY.md) - Deployment guide
- [SECURITY.md](./SECURITY.md) - Security best practices
- [.env.example](./.env.example) - Environment variables

### External Resources

- [MCP Specification](https://modelcontextprotocol.io)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Express.js Guide](https://expressjs.com/)
- [Google Cloud Run Docs](https://cloud.google.com/run/docs)
- [Safaricom MPESA API](https://developer.safaricom.co.ke)

## Lab 2 Integration

Lab 2 builds a Google ADK agent that calls this MCP server. After deploying Lab 1:

1. Note the Cloud Run service URL
2. Configure OAuth2/API Key for agent access
3. Deploy agent to use this MCP server
4. Test end-to-end workflow
