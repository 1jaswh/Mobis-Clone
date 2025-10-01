# Security Policy

## Overview

This document outlines the security policies, procedures, and best practices for the MicroFinance Platform. All team members must adhere to these policies to ensure the security and integrity of the system and user data.

## Table of Contents

1. [Security Principles](#security-principles)
2. [Authentication & Authorization](#authentication--authorization)
3. [Data Protection](#data-protection)
4. [Network Security](#network-security)
5. [Application Security](#application-security)
6. [Infrastructure Security](#infrastructure-security)
7. [Incident Response](#incident-response)
8. [Compliance](#compliance)
9. [Security Audits](#security-audits)
10. [Reporting Security Issues](#reporting-security-issues)

## Security Principles

### Defense in Depth

Implement multiple layers of security controls:
- Network security (firewalls, VPNs)
- Application security (authentication, authorization)
- Data security (encryption, access controls)
- Physical security (data center access)

### Least Privilege

- Users and services should have minimum necessary permissions
- Regular review and revocation of unnecessary access
- Time-limited elevated privileges
- Separation of duties for critical operations

### Zero Trust

- Never trust, always verify
- Verify every access request
- Assume breach and limit blast radius
- Continuous monitoring and validation

### Security by Design

- Security considerations from the start
- Threat modeling during design phase
- Security requirements in user stories
- Security testing in CI/CD pipeline

## Authentication & Authorization

### Password Policy

**Requirements:**
- Minimum 12 characters
- Must include: uppercase, lowercase, number, special character
- Cannot contain username or email
- Cannot reuse last 5 passwords
- Maximum age: 90 days
- Account lockout after 5 failed attempts (15-minute lockout)

**Implementation:**
```typescript
// backend/src/auth/password.validator.ts
export const PASSWORD_POLICY = {
  minLength: 12,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  maxAge: 90, // days
  historyCount: 5,
  maxAttempts: 5,
  lockoutDuration: 15 // minutes
};
```

### Multi-Factor Authentication (MFA)

**Requirements:**
- Mandatory for superadmin and branch_admin roles
- Optional but recommended for other roles
- Support TOTP (Time-based One-Time Password)
- Backup codes provided during setup

**Implementation:**
- Use `speakeasy` library for TOTP generation
- Store encrypted MFA secrets
- Provide 10 backup codes (single-use)
- MFA recovery process requires identity verification

### Session Management

**JWT Tokens:**
- Access token expiry: 15 minutes
- Refresh token expiry: 7 days
- Tokens stored in httpOnly cookies (web)
- Tokens stored in secure storage (mobile)
- Token rotation on refresh
- Immediate revocation on logout

**Session Security:**
```typescript
// backend/src/auth/jwt.config.ts
export const JWT_CONFIG = {
  accessToken: {
    expiresIn: '15m',
    algorithm: 'HS256'
  },
  refreshToken: {
    expiresIn: '7d',
    algorithm: 'HS256'
  },
  cookieOptions: {
    httpOnly: true,
    secure: true, // HTTPS only
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  }
};
```

### Role-Based Access Control (RBAC)

**Roles:**
1. **SUPERADMIN**: Full system access
2. **BRANCH_ADMIN**: Branch-level management
3. **TELLER**: Transaction processing
4. **FIELD_AGENT**: Member registration, loan collection
5. **MEMBER**: Self-service access

**Permission Matrix:**

| Resource | SUPERADMIN | BRANCH_ADMIN | TELLER | FIELD_AGENT | MEMBER |
|----------|------------|--------------|--------|-------------|--------|
| Users | CRUD | Read | - | - | - |
| Branches | CRUD | Read | Read | Read | - |
| Members | CRUD | CRUD | Read | CRUD | Read (self) |
| Accounts | CRUD | CRUD | CRUD | Read | Read (self) |
| Transactions | CRUD | CRUD | CRUD | Read | Read (self) |
| Loans | CRUD | CRUD | Read | CRUD | Read (self) |
| Reports | All | Branch | Branch | - | - |
| Settings | CRUD | Read | - | - | - |

**Implementation:**
```typescript
// backend/src/auth/permissions.ts
export const PERMISSIONS = {
  'users:create': ['SUPERADMIN'],
  'users:read': ['SUPERADMIN', 'BRANCH_ADMIN'],
  'users:update': ['SUPERADMIN'],
  'users:delete': ['SUPERADMIN'],
  
  'members:create': ['SUPERADMIN', 'BRANCH_ADMIN', 'FIELD_AGENT'],
  'members:read': ['SUPERADMIN', 'BRANCH_ADMIN', 'TELLER', 'FIELD_AGENT', 'MEMBER'],
  'members:update': ['SUPERADMIN', 'BRANCH_ADMIN', 'FIELD_AGENT'],
  'members:delete': ['SUPERADMIN', 'BRANCH_ADMIN'],
  
  // ... more permissions
};
```

### API Key Management

**For External Integrations:**
- API keys generated with cryptographically secure random
- Keys stored hashed (SHA-256)
- Key rotation every 90 days
- Rate limiting per API key
- Audit logging of all API key usage

## Data Protection

### Encryption at Rest

**Database Encryption:**
- Full database encryption using cloud provider's encryption
- Transparent Data Encryption (TDE) enabled
- Encrypted backups
- Encrypted database snapshots

**Field-Level Encryption:**

Sensitive fields encrypted using AES-256-GCM:
- National ID numbers
- Phone numbers
- Email addresses
- Bank account numbers
- Passwords (bcrypt hashed)
- API keys and secrets

**Implementation:**
```typescript
// backend/src/common/encryption.service.ts
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

export class EncryptionService {
  private algorithm = 'aes-256-gcm';
  private key: Buffer;

  constructor(encryptionKey: string) {
    this.key = Buffer.from(encryptionKey, 'hex');
  }

  encrypt(text: string): string {
    const iv = randomBytes(16);
    const cipher = createCipheriv(this.algorithm, this.key, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  decrypt(encryptedText: string): string {
    const [ivHex, authTagHex, encrypted] = encryptedText.split(':');
    
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = createDecipheriv(this.algorithm, this.key, iv);
    
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}
```

### Encryption in Transit

**TLS/SSL:**
- TLS 1.3 minimum
- Strong cipher suites only
- Perfect Forward Secrecy (PFS)
- HSTS enabled (max-age=31536000)
- Certificate pinning for mobile apps

**Configuration:**
```nginx
# nginx.conf
ssl_protocols TLSv1.3;
ssl_ciphers 'ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384';
ssl_prefer_server_ciphers on;
ssl_session_cache shared:SSL:10m;
ssl_session_timeout 10m;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

### Data Masking

**PII Masking in Logs:**
```typescript
// backend/src/common/logger.service.ts
export class LoggerService {
  private maskSensitiveData(data: any): any {
    const sensitiveFields = [
      'password',
      'national_id',
      'phone',
      'email',
      'account_number',
      'card_number'
    ];
    
    const masked = { ...data };
    
    for (const field of sensitiveFields) {
      if (masked[field]) {
        masked[field] = this.mask(masked[field]);
      }
    }
    
    return masked;
  }
  
  private mask(value: string): string {
    if (value.length <= 4) return '****';
    return value.slice(0, 2) + '****' + value.slice(-2);
  }
}
```

### Data Retention

**Retention Periods:**
- Active member data: Indefinite (while active)
- Inactive member data: 7 years after last activity
- Transaction records: 7 years
- Audit logs: 7 years
- Backup data: 90 days
- Temporary files: 24 hours

**Data Deletion:**
- Soft delete by default (status = DELETED)
- Hard delete after retention period
- Secure deletion (overwrite with random data)
- Deletion audit trail maintained

## Network Security

### Firewall Rules

**Inbound Rules:**
```
# Production
Allow: 443 (HTTPS) from 0.0.0.0/0
Allow: 80 (HTTP) from 0.0.0.0/0 (redirect to HTTPS)
Allow: 22 (SSH) from VPN IP range only
Deny: All other traffic

# Database
Allow: 5432 (PostgreSQL) from application subnet only
Deny: All other traffic

# Redis
Allow: 6379 (Redis) from application subnet only
Deny: All other traffic
```

**Outbound Rules:**
```
Allow: 443 (HTTPS) to 0.0.0.0/0
Allow: 53 (DNS) to 0.0.0.0/0
Allow: 25, 587 (SMTP) to email provider
Deny: All other traffic
```

### VPN Access

**Requirements:**
- VPN required for SSH access to servers
- VPN required for database access
- Multi-factor authentication for VPN
- VPN session timeout: 8 hours
- VPN logs retained for 90 days

### DDoS Protection

**Measures:**
- Cloud provider DDoS protection enabled
- Rate limiting at multiple layers
- Web Application Firewall (WAF)
- Geographic restrictions (if applicable)
- Traffic monitoring and alerting

## Application Security

### Input Validation

**All user inputs must be validated:**

```typescript
// backend/src/members/dto/create-member.dto.ts
import { IsEmail, IsPhoneNumber, IsNotEmpty, Length, Matches } from 'class-validator';

export class CreateMemberDto {
  @IsNotEmpty()
  @Length(2, 100)
  @Matches(/^[a-zA-Z\s'-]+$/)
  first_name: string;

  @IsNotEmpty()
  @Length(2, 100)
  @Matches(/^[a-zA-Z\s'-]+$/)
  last_name: string;

  @IsEmail()
  email: string;

  @IsPhoneNumber()
  phone: string;

  @IsNotEmpty()
  @Matches(/^[A-Z0-9]{6,20}$/)
  national_id: string;
}
```

### SQL Injection Prevention

**Use Parameterized Queries:**
```typescript
// ✅ GOOD - Using Prisma ORM (parameterized)
const member = await prisma.member.findUnique({
  where: { id: memberId }
});

// ❌ BAD - Raw SQL with string concatenation
const member = await prisma.$queryRaw(
  `SELECT * FROM members WHERE id = '${memberId}'`
);

// ✅ GOOD - Raw SQL with parameters
const member = await prisma.$queryRaw(
  `SELECT * FROM members WHERE id = $1`,
  memberId
);
```

### XSS Prevention

**Output Encoding:**
```typescript
// frontend/src/utils/sanitize.ts
import DOMPurify from 'dompurify';

export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a'],
    ALLOWED_ATTR: ['href']
  });
}
```

**Content Security Policy:**
```typescript
// backend/src/main.ts
import helmet from 'helmet';

app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    scriptSrc: ["'self'"],
    imgSrc: ["'self'", 'data:', 'https:'],
    connectSrc: ["'self'"],
    fontSrc: ["'self'"],
    objectSrc: ["'none'"],
    mediaSrc: ["'self'"],
    frameSrc: ["'none'"]
  }
}));
```

### CSRF Protection

**Implementation:**
```typescript
// backend/src/main.ts
import * as csurf from 'csurf';

app.use(csurf({
  cookie: {
    httpOnly: true,
    secure: true,
    sameSite: 'strict'
  }
}));
```

### Rate Limiting

**API Rate Limits:**
```typescript
// backend/src/common/rate-limit.config.ts
import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // limit each IP to 5 login attempts per windowMs
  skipSuccessfulRequests: true,
});
```

### Secure Headers

**HTTP Security Headers:**
```typescript
// backend/src/main.ts
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: true,
  crossOriginEmbedderPolicy: true,
  crossOriginOpenerPolicy: true,
  crossOriginResourcePolicy: true,
  dnsPrefetchControl: true,
  frameguard: { action: 'deny' },
  hidePoweredBy: true,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  ieNoOpen: true,
  noSniff: true,
  originAgentCluster: true,
  permittedCrossDomainPolicies: false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xssFilter: true
}));
```

## Infrastructure Security

### Container Security

**Docker Best Practices:**
```dockerfile
# Use specific version tags
FROM node:20.10.0-alpine

# Run as non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs

# Don't include secrets in image
# Use build args or runtime secrets

# Scan images for vulnerabilities
# docker scan microfinance-backend:latest

# Sign images
# docker trust sign microfinance-backend:latest
```

### Kubernetes Security

**Pod Security Standards:**
```yaml
# infra/kubernetes/base/pod-security-policy.yaml
apiVersion: policy/v1beta1
kind:PodSecurityPolicy
metadata:
  name: restricted
spec:
  privileged: false
  allowPrivilegeEscalation: false
  requiredDropCapabilities:
    - ALL
  volumes:
    - 'configMap'
    - 'emptyDir'
    - 'projected'
    - 'secret'
    - 'downwardAPI'
    - 'persistentVolumeClaim'
  hostNetwork: false
  hostIPC: false
  hostPID: false
  runAsUser:
    rule: 'MustRunAsNonRoot'
  seLinux:
    rule: 'RunAsAny'
  fsGroup:
    rule: 'RunAsAny'
  readOnlyRootFilesystem: true
```

**Network Policies:**
```yaml
# infra/kubernetes/base/network-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: backend-network-policy
spec:
  podSelector:
    matchLabels:
      app: backend
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: frontend
      ports:
        - protocol: TCP
          port: 3000
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - protocol: TCP
          port: 5432
    - to:
        - podSelector:
            matchLabels:
              app: redis
      ports:
        - protocol: TCP
          port: 6379
```

### Secrets Management

**Use Cloud Provider Secrets Manager:**

```typescript
// backend/src/config/secrets.service.ts
import { SecretsManager } from 'aws-sdk';

export class SecretsService {
  private client: SecretsManager;

  constructor() {
    this.client = new SecretsManager({
      region: process.env.AWS_REGION
    });
  }

  async getSecret(secretName: string): Promise<string> {
    const data = await this.client.getSecretValue({
      SecretId: secretName
    }).promise();

    return data.SecretString;
  }
}
```

**Never commit secrets to Git:**
```gitignore
# .gitignore
.env
.env.*
!.env.example
*.key
*.pem
secrets/
```

## Incident Response

### Incident Classification

**Severity Levels:**

1. **Critical (P1)**
   - Data breach
   - Complete system outage
   - Unauthorized access to production
   - Response time: Immediate

2. **High (P2)**
   - Partial system outage
   - Security vulnerability discovered
   - Significant performance degradation
   - Response time: 1 hour

3. **Medium (P3)**
   - Minor security issue
   - Non-critical feature unavailable
   - Response time: 4 hours

4. **Low (P4)**
   - Minor bug
   - Enhancement request
   - Response time: 24 hours

### Incident Response Process

```mermaid
graph TD
    A[Incident Detected] --> B[Classify Severity]
    B --> C[Notify Response Team]
    C --> D[Contain Incident]
    D --> E[Investigate Root Cause]
    E --> F[Remediate]
    F --> G[Document]
    G --> H[Post-Mortem]
    H --> I[Implement Preventive Measures]
```

### Incident Response Team

**Roles:**
- **Incident Commander**: Coordinates response
- **Technical Lead**: Leads technical investigation
- **Communications Lead**: Handles internal/external communications
- **Security Lead**: Assesses security implications
- **Legal/Compliance**: Handles regulatory requirements

### Breach Notification

**Timeline:**
- Internal notification: Immediate
- Management notification: Within 1 hour
- Customer notification: Within 72 hours (if PII affected)
- Regulatory notification: As required by law (e.g., GDPR: 72 hours)

## Compliance

### GDPR Compliance

**Data Subject Rights:**
1. **Right to Access**: Provide data export within 30 days
2. **Right to Rectification**: Allow data correction
3. **Right to Erasure**: Implement data deletion
4. **Right to Portability**: Provide data in machine-readable format
5. **Right to Object**: Allow opt-out of processing

**Implementation:**
```typescript
// backend/src/members/members.service.ts
export class MembersService {
  // Right to Access
  async exportMemberData(memberId: string): Promise<MemberDataExport> {
    const member = await this.prisma.member.findUnique({
      where: { id: memberId },
      include: {
        accounts: true,
        loans: true,
        transactions: true,
        documents: true
      }
    });
    
    return this.formatForExport(member);
  }

  // Right to Erasure
  async deleteMemberData(memberId: string): Promise<void> {
    // Anonymize instead of delete (for audit trail)
    await this.prisma.member.update({
      where: { id: memberId },
      data: {
        first_name: 'DELETED',
        last_name: 'DELETED',
        email: `deleted_${memberId}@example.com`,
        phone: 'DELETED',
        national_id: 'DELETED',
        status: 'DELETED'
      }
    });
  }
}
```

### KYC/AML Compliance

**Know Your Customer (KYC):**
- Collect and verify identity documents
- Verify address
- Screen against sanctions lists
- Ongoing monitoring

**Anti-Money Laundering (AML):**
- Transaction monitoring
- Suspicious activity reporting
- Record keeping (5-7 years)
- Customer due diligence

**Implementation:**
```typescript
// backend/src/compliance/aml.service.ts
export class AMLService {
  async screenTransaction(transaction: Transaction): Promise<AMLResult> {
    // Check transaction amount thresholds
    if (transaction.amount > 10000) {
      await this.flagForReview(transaction, 'HIGH_VALUE');
    }

    // Check for unusual patterns
    const recentTransactions = await this.getRecentTransactions(
      transaction.member_id,
      7 // days
    );

    if (this.detectUnusualPattern(recentTransactions)) {
      await this.flagForReview(transaction, 'UNUSUAL_PATTERN');
    }

    // Screen against sanctions lists
    const sanctionsCheck = await this.checkSanctionsList(
      transaction.member_id
    );

    if (sanctionsCheck.isMatch) {
      await this.blockTransaction(transaction);
      await this.notifyCompliance(transaction, sanctionsCheck);
    }

    return { approved: true };
  }
}
```

### PCI DSS Compliance

**If handling card payments:**
- Never store full card numbers
- Use tokenization
- Encrypt card data in transit
- Regular security assessments
- Maintain secure network
- Implement access controls

## Security Audits

### Regular Audits

**Schedule:**
- **Daily**: Automated vulnerability scans
- **Weekly**: Dependency audits
- **Monthly**: Access review
- **Quarterly**: Penetration testing
- **Annually**: Full security audit

### Automated Security Scanning

```yaml
# .github/workflows/security-scan.yml
name: Security Scan

on:
  push:
    branches: [main, develop]
  schedule:
    - cron: '0 0 * * *' # Daily

jobs:
  security-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Run Snyk Security Scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
      
      - name: Run OWASP Dependency Check
        uses: dependency-check/Dependency-Check_Action@main
        with:
          project: 'microfinance-platform'
          path: '.'
          format: 'HTML'
      
      - name: Run Trivy Container Scan
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: 'microfinance-backend:latest'
          format: 'sarif'
          output: 'trivy-results.sarif'
```

### Penetration Testing

**Scope:**
- Web application
- API endpoints
- Mobile application
- Infrastructure
- Social engineering

**Frequency:**
- Quarterly for production
- After major releases
- When significant changes made

## Reporting Security Issues

### Responsible Disclosure

**How to Report:**
1. Email: security@example.com
2. PGP Key: Available at https://example.com/security/pgp
3. Bug Bounty: https://bugcrowd.com/example

**What to Include:**
- Description of vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

**Response Timeline:**
- Acknowledgment: Within 24 hours
- Initial assessment: Within 72 hours
- Fix timeline: Based on severity
- Public disclosure: After fix deployed (coordinated)

### Bug Bounty Program

**Rewards:**
- Critical: $1,000 - $5,000
- High: $500 - $1,000
- Medium: $100 - $500
- Low: $50 - $100

**Out of Scope:**
- Social engineering
- Physical attacks
- DoS/DDoS attacks
- Spam
- Previously reported issues

## Security Training

### Required Training

**All Team Members:**
- Security awareness (annually)
- Phishing awareness (quarterly)
- Password management
- Data handling

**Developers:**
- Secure coding practices
- OWASP Top 10
- Security testing
- Incident response

**Operations:**
- Infrastructure security
- Incident response
- Disaster recovery
- Compliance requirements

## Appendix

### Security Checklist

**Pre-Deployment:**
- [ ] All dependencies updated
- [ ] Security scan passed
- [ ] Penetration test completed
- [ ] Secrets rotated
- [ ] Backups verified
- [ ] Monitoring configured
- [ ] Incident response plan reviewed

**Post-Deployment:**
- [ ] Health checks passing
- [ ] Monitoring active
- [ ] Logs flowing
- [ ] Alerts configured
- [ ] Team notified
- [ ] Documentation updated

### Security Contacts

- **Security Team**: security@example.com
- **Incident Response**: incident@example.com
- **Emergency Hotline**: +1-XXX-XXX-XXXX
- **Bug Bounty**: bugbounty@example.com

### References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [CWE Top 25](https://cwe.mitre.org/top25/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [GDPR Guidelines](https://gdpr.eu/)
- [PCI DSS Standards](https://www.pcisecuritystandards.org/)

---

**Last Updated**: 2024-01-01  
**Version**: 1.0  
**Next Review**: 2024-04-01