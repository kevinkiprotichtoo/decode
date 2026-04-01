# Security Policy & Best Practices

## Overview

This document outlines security considerations and best practices for the MPESA Express MCP server deployment on Google Cloud Run.

## Authentication & Authorization

### API Key Security

- **Length**: Minimum 32 characters, preferably 64+
- **Format**: Randomly generated alphanumeric strings
- **Storage**: Keep in Google Secret Manager, never commit to repository
- **Rotation**: Rotate keys every 90 days
- **Validation**: Server-side validation of key format and expiry

### OAuth2/JWT Authentication

- **Token Signing**: RS256 algorithm only
- **Audience Validation**: Always verify token audience
- **Expiration**: Enforce short-lived tokens (15-30 minutes)
- **Issuer Validation**: Verify issuer is from trusted source
- **Scope Validation**: Enforce required scopes per endpoint

### Service Account Management

- **Principle of Least Privilege**: Grant only necessary IAM roles
- **Role Assignment**: Review quarterly
- **Key Rotation**: Rotate service account keys every 90 days
- **Audit**: Enable audit logging for service account usage

## Data Protection

### In Transit

- **TLS 1.2+**: All communications encrypted
- **Certificate Pinning**: Consider implementing for API connections
- **HSTS**: Enable Strict-Transport-Security headers

### At Rest

- **Firestore Encryption**: Google-managed encryption keys (default)
- **Server-side Encryption**: Enable for additional protection
- **Sensitive Data**: Hash PII where possible

### MPESA Credentials

- **Secret Manager**: Store all MPESA credentials
- **Never Log**: Credentials must never appear in logs
- **Restricted Access**: Limit service account access to specific secrets
- **Audit Trail**: Enable and monitor secret access logs

## Network Security

### Cloud Run Configuration

- **VPC Connector**: Consider private networking for sensitive deployments
- **IP Restrictions**: Use VPC for network isolation
- **Ingress Policy**: Restrict to HTTPS only
- **Load Balancing**: Use Cloud Load Balancer for DDoS protection

### Firewall Rules

```bash
# Allow only authenticated requests
gcloud compute security-policies create mpesa-express-mcp
gcloud compute security-policies rules create 100 \
  --action "deny-403" \
  --security-policy mpesa-express-mcp \
  --expression "origin.region_code == 'CN' || origin.region_code == 'RU'"
```

### API Gateway

- **Rate Limiting**: Enforce via Apigee
  - Global: 10,000 requests/minute
  - Per API Key: 100 requests/minute
  - Per IP: 50 requests/minute

## Input Validation

### Phone Number Validation

- **Format**: Must match `254[0-9]{9}`
- **Length**: Exactly 12 digits
- **Whitelist**: Kenya country code (254)

### Amount Validation

- **Range**: 1 KES to 150,000 KES
- **Precision**: Maximum 2 decimal places
- **Format**: Numeric only

### Request Validation

```typescript
// Example validation
if (!phoneNumber.match(/^254\d{9}$/)) {
  throw new ValidationError('Invalid phone number format');
}

if (amount < 1 || amount > 150000) {
  throw new ValidationError('Amount out of valid range');
}
```

## Logging & Monitoring

### What to Log

- ✅ API method calls
- ✅ Request/response status codes
- ✅ Error messages (without sensitive data)
- ✅ User actions (authenticated requests)
- ✅ Rate limit violations
- ✅ Security events (auth failures)

### What NOT to Log

- ❌ Full request/response bodies
- ❌ MPESA API credentials
- ❌ API keys or tokens
- ❌ Full phone numbers (last 4 digits only)
- ❌ Full transaction amounts (in some contexts)
- ❌ PII or sensitive customer data

### Structured Logging

```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "severity": "INFO",
  "requestId": "uuid",
  "method": "mpesa.stk_push",
  "status": 200,
  "duration_ms": 1250,
  "user": "masked",
  "message": "STK Push initiated"
}
```

### Monitoring Dashboards

Create alerts for:
- Error rate > 5%
- Latency > 5 seconds (p95)
- More than 10 failed auth attempts/minute
- Unusual geographic patterns
- Quota exhaustion

## Deployment Security

### Pre-Deployment Checks

```bash
# Static code analysis
npm run lint

# Security vulnerabilities
npm audit

# SAST (Static Application Security Testing)
gcloud sast scans create --source src/

# Container scanning
gcloud container images scan IMAGE_URL
```

### Environment Variables

- Never commit `.env` to repository
- Use `.env.example` as template
- Rotate secrets regularly
- Use GitHub secrets for CI/CD

### Container Security

```dockerfile
# Use minimal base image
FROM node:18-alpine

# Run as non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs

# Set security headers
RUN npm install --only=production
```

## Compliance & Audit

### Audit Logging Configuration

```bash
# Enable Cloud Audit Logs
gcloud projects add-iam-policy-binding decodefour \
  --member=user:your-email@example.com \
  --role=roles/logging.admin

# Enable data access logs
gcloud logging sinks create audit-sink \
  logging.googleapis.com/projects/decodefour/logs/cloudaudit.googleapis.com \
  --log-filter='resource.type="cloud_run_revision"'
```

### PCI-DSS Considerations

If handling payment data:
- [ ] Encrypt data in transit
- [ ] Encrypt data at rest
- [ ] Validate inputs
- [ ] Maintain audit logs
- [ ] Restrict access via IAM
- [ ] Regular security assessments

### GDPR Compliance

If serving EU customers:
- [ ] Data residency: Store data in EU region
- [ ] Privacy policy: Document data usage
- [ ] User consent: Obtain before processing
- [ ] Right to deletion: Implement data deletion
- [ ] Incident response: Document procedures

## Incident Response

### Security Incident Procedures

1. **Detection**: Monitor logs for suspicious activity
2. **Containment**: Immediately disable compromised credentials
3. **Investigation**: Review audit logs and metrics
4. **Remediation**: Patch vulnerabilities, rotate secrets
5. **Communication**: Notify affected parties
6. **Post-Mortem**: Document and prevent recurrence

### Key Contacts

```
Security Team: security@example.com
Incident Hotline: +1-XXX-XXX-XXXX
```

## Security Checklist

- [ ] All credentials stored in Secret Manager
- [ ] API keys rotated within last 90 days
- [ ] Service accounts have minimal required roles
- [ ] Cloud Audit Logs enabled
- [ ] TLS 1.2+ enforced
- [ ] Input validation implemented
- [ ] Rate limiting configured
- [ ] Error messages don't leak sensitive data
- [ ] CORS properly configured
- [ ] HTTPS only (no HTTP)
- [ ] Security headers configured
- [ ] DDoS protection enabled
- [ ] Database encryption enabled
- [ ] Backup strategy documented
- [ ] Disaster recovery plan exists

## Third-Party Dependencies

### Vulnerability Scanning

```bash
# Regular audits
npm audit
npm audit fix

# In CI/CD pipeline
npm audit --audit-level=moderate
```

### Supported Versions

- Node.js: 18 LTS minimum
- Express: ^4.18.0
- TypeScript: ^5.3.0

### Update Policy

- Security patches: Apply immediately
- Minor updates: Within 30 days
- Major updates: Within 90 days

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Google Cloud Security Best Practices](https://cloud.google.com/security/best-practices)
- [Safaricom API Security](https://developer.safaricom.co.ke/docs/#security)
- [PCI-DSS Compliance Guide](https://www.pcisecuritystandards.org/)
- [GDPR Compliance](https://gdpr-info.eu/)
