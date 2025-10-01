# Deployment Guide

## Overview

This guide provides step-by-step instructions for deploying the MicroFinance Platform across different environments: development, staging, and production.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Local Development Deployment](#local-development-deployment)
4. [Staging Deployment](#staging-deployment)
5. [Production Deployment](#production-deployment)
6. [Cloud Provider Specific Guides](#cloud-provider-specific-guides)
7. [Post-Deployment Verification](#post-deployment-verification)
8. [Rollback Procedures](#rollback-procedures)
9. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Tools

- **Docker**: 24.0+ and Docker Compose 2.20+
- **Kubernetes**: kubectl 1.28+
- **Terraform**: 1.6+
- **Node.js**: 20 LTS
- **Git**: 2.40+
- **Cloud CLI**: AWS CLI / gcloud / Azure CLI (depending on provider)

### Required Access

- Git repository access
- Container registry credentials
- Cloud provider credentials
- Database credentials
- SSL certificates
- Domain name and DNS access

### Required Knowledge

- Basic Docker and Kubernetes concepts
- Cloud provider fundamentals
- Database administration
- SSL/TLS certificate management

## Environment Setup

### Environment Variables

Create environment-specific `.env` files:

#### Development (`.env.development`)

```env
# Application
NODE_ENV=development
PORT=3000
API_VERSION=v1

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/microfinance_dev
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10

# Redis
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=dev-secret-change-in-production
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=dev-refresh-secret
REFRESH_TOKEN_EXPIRES_IN=7d

# Email
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=noreply@example.com

# SMS (Mock)
SMS_PROVIDER=mock
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

# Mobile Money (Mock)
MOBILE_MONEY_PROVIDER=mock
MTN_API_KEY=
MTN_API_SECRET=
MPESA_CONSUMER_KEY=
MPESA_CONSUMER_SECRET=
AIRTEL_CLIENT_ID=
AIRTEL_CLIENT_SECRET=

# Storage
STORAGE_PROVIDER=local
STORAGE_PATH=./uploads
AWS_S3_BUCKET=
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=

# Logging
LOG_LEVEL=debug
LOG_FORMAT=json

# CORS
CORS_ORIGIN=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX=100
```

#### Staging (`.env.staging`)

```env
# Application
NODE_ENV=staging
PORT=3000
API_VERSION=v1
BASE_URL=https://api-staging.example.com

# Database (Managed Service)
DATABASE_URL=postgresql://user:password@staging-db.example.com:5432/microfinance_staging
DATABASE_POOL_MIN=5
DATABASE_POOL_MAX=20
DATABASE_SSL=true

# Redis (Managed Service)
REDIS_URL=redis://staging-redis.example.com:6379
REDIS_PASSWORD=staging-redis-password
REDIS_TLS=true

# JWT
JWT_SECRET=staging-jwt-secret-from-secrets-manager
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=staging-refresh-secret-from-secrets-manager
REFRESH_TOKEN_EXPIRES_IN=7d

# Email
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=staging-sendgrid-api-key
SMTP_FROM=noreply@staging.example.com

# SMS (Test Mode)
SMS_PROVIDER=twilio
TWILIO_ACCOUNT_SID=staging-account-sid
TWILIO_AUTH_TOKEN=staging-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# Mobile Money (Test Mode)
MOBILE_MONEY_PROVIDER=real
MTN_API_KEY=staging-mtn-key
MTN_API_SECRET=staging-mtn-secret
MTN_ENVIRONMENT=sandbox
MPESA_CONSUMER_KEY=staging-mpesa-key
MPESA_CONSUMER_SECRET=staging-mpesa-secret
MPESA_ENVIRONMENT=sandbox

# Storage (S3)
STORAGE_PROVIDER=s3
AWS_S3_BUCKET=microfinance-staging-uploads
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=staging-access-key
AWS_SECRET_ACCESS_KEY=staging-secret-key

# Logging
LOG_LEVEL=info
LOG_FORMAT=json

# CORS
CORS_ORIGIN=https://staging.example.com

# Rate Limiting
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX=100

# Monitoring
SENTRY_DSN=https://staging-sentry-dsn@sentry.io/project
NEW_RELIC_LICENSE_KEY=staging-newrelic-key
```

#### Production (`.env.production`)

```env
# Application
NODE_ENV=production
PORT=3000
API_VERSION=v1
BASE_URL=https://api.example.com

# Database (Managed Service with Replication)
DATABASE_URL=postgresql://user:password@prod-db.example.com:5432/microfinance_prod
DATABASE_POOL_MIN=10
DATABASE_POOL_MAX=50
DATABASE_SSL=true
DATABASE_READ_REPLICA_URL=postgresql://user:password@prod-db-replica.example.com:5432/microfinance_prod

# Redis (Managed Cluster)
REDIS_URL=redis://prod-redis.example.com:6379
REDIS_PASSWORD=prod-redis-password-from-secrets-manager
REDIS_TLS=true
REDIS_CLUSTER=true

# JWT (From Secrets Manager)
JWT_SECRET=prod-jwt-secret-from-secrets-manager
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=prod-refresh-secret-from-secrets-manager
REFRESH_TOKEN_EXPIRES_IN=7d

# Email
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=prod-sendgrid-api-key-from-secrets-manager
SMTP_FROM=noreply@example.com

# SMS (Production)
SMS_PROVIDER=twilio
TWILIO_ACCOUNT_SID=prod-account-sid-from-secrets-manager
TWILIO_AUTH_TOKEN=prod-auth-token-from-secrets-manager
TWILIO_PHONE_NUMBER=+1234567890

# Mobile Money (Production)
MOBILE_MONEY_PROVIDER=real
MTN_API_KEY=prod-mtn-key-from-secrets-manager
MTN_API_SECRET=prod-mtn-secret-from-secrets-manager
MTN_ENVIRONMENT=production
MPESA_CONSUMER_KEY=prod-mpesa-key-from-secrets-manager
MPESA_CONSUMER_SECRET=prod-mpesa-secret-from-secrets-manager
MPESA_ENVIRONMENT=production
AIRTEL_CLIENT_ID=prod-airtel-id-from-secrets-manager
AIRTEL_CLIENT_SECRET=prod-airtel-secret-from-secrets-manager

# Storage (S3 with CloudFront)
STORAGE_PROVIDER=s3
AWS_S3_BUCKET=microfinance-prod-uploads
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=prod-access-key-from-secrets-manager
AWS_SECRET_ACCESS_KEY=prod-secret-key-from-secrets-manager
CLOUDFRONT_DOMAIN=cdn.example.com

# Logging
LOG_LEVEL=warn
LOG_FORMAT=json

# CORS
CORS_ORIGIN=https://app.example.com,https://www.example.com

# Rate Limiting
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX=100

# Monitoring
SENTRY_DSN=https://prod-sentry-dsn@sentry.io/project
NEW_RELIC_LICENSE_KEY=prod-newrelic-key-from-secrets-manager
DATADOG_API_KEY=prod-datadog-key-from-secrets-manager

# Security
ENCRYPTION_KEY=prod-encryption-key-from-secrets-manager
HELMET_CSP_ENABLED=true
```

## Local Development Deployment

### Step 1: Clone Repository

```bash
git clone https://github.com/your-org/microfinance-platform.git
cd microfinance-platform
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Set Up Environment

```bash
cp .env.example .env.development
# Edit .env.development with your local configuration
```

### Step 4: Start Services with Docker Compose

```bash
docker-compose up -d
```

This starts:
- PostgreSQL (port 5432)
- Redis (port 6379)
- MailHog (SMTP: 1025, Web UI: 8025)
- MinIO (API: 9000, Console: 9001)

### Step 5: Run Database Migrations

```bash
cd backend
npm run prisma:migrate
npm run prisma:generate
```

### Step 6: Seed Database

```bash
npm run seed
```

### Step 7: Start Backend

```bash
npm run start:dev
```

Backend runs on http://localhost:3000

### Step 8: Start Frontend

```bash
cd ../frontend
npm run dev
```

Frontend runs on http://localhost:5173

### Step 9: Start Mobile App

```bash
cd ../mobile
npm start
```

Scan QR code with Expo Go app

### Verification

- Backend API: http://localhost:3000/api/v1/health
- API Docs: http://localhost:3000/api/docs
- Frontend: http://localhost:5173
- MailHog: http://localhost:8025
- MinIO Console: http://localhost:9001

## Staging Deployment

### Prerequisites

- Kubernetes cluster (EKS, GKE, or AKS)
- Container registry (ECR, GCR, or ACR)
- Managed PostgreSQL database
- Managed Redis instance
- SSL certificate
- Domain name configured

### Step 1: Build and Push Docker Images

```bash
# Build backend image
cd backend
docker build -t your-registry/microfinance-backend:staging .
docker push your-registry/microfinance-backend:staging

# Build frontend image
cd ../frontend
docker build -t your-registry/microfinance-frontend:staging .
docker push your-registry/microfinance-frontend:staging
```

### Step 2: Create Kubernetes Namespace

```bash
kubectl create namespace microfinance-staging
```

### Step 3: Create Secrets

```bash
# Create database secret
kubectl create secret generic db-credentials \
  --from-literal=url='postgresql://user:password@host:5432/db' \
  -n microfinance-staging

# Create JWT secrets
kubectl create secret generic jwt-secrets \
  --from-literal=secret='your-jwt-secret' \
  --from-literal=refresh-secret='your-refresh-secret' \
  -n microfinance-staging

# Create API keys
kubectl create secret generic api-keys \
  --from-file=.env.staging \
  -n microfinance-staging
```

### Step 4: Apply Kubernetes Manifests

```bash
kubectl apply -k infra/kubernetes/overlays/staging
```

### Step 5: Verify Deployment

```bash
# Check pods
kubectl get pods -n microfinance-staging

# Check services
kubectl get svc -n microfinance-staging

# Check ingress
kubectl get ingress -n microfinance-staging

# View logs
kubectl logs -f deployment/backend -n microfinance-staging
```

### Step 6: Run Database Migrations

```bash
# Get backend pod name
POD=$(kubectl get pod -n microfinance-staging -l app=backend -o jsonpath='{.items[0].metadata.name}')

# Run migrations
kubectl exec -it $POD -n microfinance-staging -- npm run prisma:migrate

# Seed database (optional)
kubectl exec -it $POD -n microfinance-staging -- npm run seed
```

### Step 7: Configure DNS

Point your staging domain to the load balancer:

```bash
# Get load balancer address
kubectl get ingress -n microfinance-staging
```

Create DNS A record:
- `api-staging.example.com` → Load Balancer IP
- `staging.example.com` → Load Balancer IP

### Step 8: Verify SSL Certificate

```bash
curl -I https://api-staging.example.com/api/v1/health
```

## Production Deployment

### Pre-Deployment Checklist

- [ ] All tests passing in staging
- [ ] Security audit completed
- [ ] Performance testing completed
- [ ] Backup strategy verified
- [ ] Rollback plan documented
- [ ] Team notified of deployment
- [ ] Maintenance window scheduled (if needed)
- [ ] Monitoring alerts configured
- [ ] On-call engineer assigned

### Step 1: Provision Infrastructure with Terraform

```bash
cd infra/terraform

# Initialize Terraform
terraform init

# Review plan
terraform plan -var-file=production.tfvars

# Apply infrastructure
terraform apply -var-file=production.tfvars
```

This provisions:
- Kubernetes cluster
- PostgreSQL database (with read replicas)
- Redis cluster
- S3 buckets
- Load balancers
- Security groups
- IAM roles

### Step 2: Configure Kubernetes Cluster

```bash
# Get cluster credentials
aws eks update-kubeconfig --name microfinance-prod --region us-east-1

# Verify connection
kubectl cluster-info
```

### Step 3: Install Required Add-ons

```bash
# Install NGINX Ingress Controller
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.1/deploy/static/provider/cloud/deploy.yaml

# Install Cert Manager (for SSL)
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml

# Install Metrics Server
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

### Step 4: Create Production Namespace

```bash
kubectl create namespace microfinance-prod
```

### Step 5: Create Secrets from AWS Secrets Manager

```bash
# Script to fetch secrets from AWS Secrets Manager
./scripts/create-k8s-secrets.sh production
```

Or manually:

```bash
# Database credentials
kubectl create secret generic db-credentials \
  --from-literal=url="$(aws secretsmanager get-secret-value --secret-id prod/db/url --query SecretString --output text)" \
  -n microfinance-prod

# JWT secrets
kubectl create secret generic jwt-secrets \
  --from-literal=secret="$(aws secretsmanager get-secret-value --secret-id prod/jwt/secret --query SecretString --output text)" \
  --from-literal=refresh-secret="$(aws secretsmanager get-secret-value --secret-id prod/jwt/refresh --query SecretString --output text)" \
  -n microfinance-prod
```

### Step 6: Build and Push Production Images

```bash
# Tag with version
VERSION=$(git describe --tags --always)

# Build and push backend
cd backend
docker build -t your-registry/microfinance-backend:$VERSION .
docker push your-registry/microfinance-backend:$VERSION

# Build and push frontend
cd ../frontend
docker build -t your-registry/microfinance-frontend:$VERSION .
docker push your-registry/microfinance-frontend:$VERSION

# Tag as latest
docker tag your-registry/microfinance-backend:$VERSION your-registry/microfinance-backend:latest
docker push your-registry/microfinance-backend:latest
```

### Step 7: Deploy to Production

```bash
# Update image tags in manifests
cd infra/kubernetes/overlays/production
kustomize edit set image backend=your-registry/microfinance-backend:$VERSION
kustomize edit set image frontend=your-registry/microfinance-frontend:$VERSION

# Apply manifests
kubectl apply -k infra/kubernetes/overlays/production

# Watch rollout
kubectl rollout status deployment/backend -n microfinance-prod
kubectl rollout status deployment/frontend -n microfinance-prod
```

### Step 8: Run Database Migrations

```bash
# Create migration job
kubectl apply -f infra/kubernetes/jobs/migration-job.yaml -n microfinance-prod

# Watch migration
kubectl logs -f job/db-migration -n microfinance-prod

# Verify migration completed
kubectl get job db-migration -n microfinance-prod
```

### Step 9: Configure Production DNS

```bash
# Get load balancer address
LB_ADDRESS=$(kubectl get ingress -n microfinance-prod -o jsonpath='{.items[0].status.loadBalancer.ingress[0].hostname}')

echo "Configure DNS:"
echo "api.example.com → $LB_ADDRESS"
echo "app.example.com → $LB_ADDRESS"
```

### Step 10: Verify SSL Certificates

```bash
# Check certificate
kubectl get certificate -n microfinance-prod

# Verify HTTPS
curl -I https://api.example.com/api/v1/health
```

### Step 11: Enable Monitoring

```bash
# Deploy Prometheus
kubectl apply -f infra/kubernetes/monitoring/prometheus.yaml

# Deploy Grafana
kubectl apply -f infra/kubernetes/monitoring/grafana.yaml

# Configure alerts
kubectl apply -f infra/kubernetes/monitoring/alerts.yaml
```

### Step 12: Smoke Tests

```bash
# Run smoke tests
./scripts/smoke-tests.sh production

# Check health endpoints
curl https://api.example.com/api/v1/health
curl https://api.example.com/api/v1/health/db
curl https://api.example.com/api/v1/health/redis
```

## Cloud Provider Specific Guides

### AWS Deployment

#### Prerequisites
- AWS CLI configured
- EKS cluster
- RDS PostgreSQL
- ElastiCache Redis
- S3 buckets
- Route 53 for DNS

#### Quick Deploy Script

```bash
#!/bin/bash
# deploy-aws.sh

# Set variables
CLUSTER_NAME="microfinance-prod"
REGION="us-east-1"
VERSION=$(git describe --tags --always)

# Update kubeconfig
aws eks update-kubeconfig --name $CLUSTER_NAME --region $REGION

# Build and push to ECR
aws ecr get-login-password --region $REGION | docker login --username AWS --password-stdin $ECR_REGISTRY

docker build -t $ECR_REGISTRY/backend:$VERSION ./backend
docker push $ECR_REGISTRY/backend:$VERSION

docker build -t $ECR_REGISTRY/frontend:$VERSION ./frontend
docker push $ECR_REGISTRY/frontend:$VERSION

# Deploy to EKS
kubectl apply -k infra/kubernetes/overlays/production

# Wait for rollout
kubectl rollout status deployment/backend -n microfinance-prod
kubectl rollout status deployment/frontend -n microfinance-prod

echo "Deployment complete!"
```

### Google Cloud Platform (GCP) Deployment

#### Prerequisites
- gcloud CLI configured
- GKE cluster
- Cloud SQL PostgreSQL
- Memorystore Redis
- Cloud Storage buckets
- Cloud DNS

#### Quick Deploy Script

```bash
#!/bin/bash
# deploy-gcp.sh

# Set variables
CLUSTER_NAME="microfinance-prod"
REGION="us-central1"
PROJECT_ID="your-project-id"
VERSION=$(git describe --tags --always)

# Get cluster credentials
gcloud container clusters get-credentials $CLUSTER_NAME --region $REGION --project $PROJECT_ID

# Build and push to GCR
gcloud auth configure-docker

docker build -t gcr.io/$PROJECT_ID/backend:$VERSION ./backend
docker push gcr.io/$PROJECT_ID/backend:$VERSION

docker build -t gcr.io/$PROJECT_ID/frontend:$VERSION ./frontend
docker push gcr.io/$PROJECT_ID/frontend:$VERSION

# Deploy to GKE
kubectl apply -k infra/kubernetes/overlays/production

# Wait for rollout
kubectl rollout status deployment/backend -n microfinance-prod
kubectl rollout status deployment/frontend -n microfinance-prod

echo "Deployment complete!"
```

### Azure Deployment

#### Prerequisites
- Azure CLI configured
- AKS cluster
- Azure Database for PostgreSQL
- Azure Cache for Redis
- Azure Blob Storage
- Azure DNS

#### Quick Deploy Script

```bash
#!/bin/bash
# deploy-azure.sh

# Set variables
CLUSTER_NAME="microfinance-prod"
RESOURCE_GROUP="microfinance-rg"
ACR_NAME="microfinanceacr"
VERSION=$(git describe --tags --always)

# Get cluster credentials
az aks get-credentials --name $CLUSTER_NAME --resource-group $RESOURCE_GROUP

# Build and push to ACR
az acr login --name $ACR_NAME

docker build -t $ACR_NAME.azurecr.io/backend:$VERSION ./backend
docker push $ACR_NAME.azurecr.io/backend:$VERSION

docker build -t $ACR_NAME.azurecr.io/frontend:$VERSION ./frontend
docker push $ACR_NAME.azurecr.io/frontend:$VERSION

# Deploy to AKS
kubectl apply -k infra/kubernetes/overlays/production

# Wait for rollout
kubectl rollout status deployment/backend -n microfinance-prod
kubectl rollout status deployment/frontend -n microfinance-prod

echo "Deployment complete!"
```

## Post-Deployment Verification

### Health Checks

```bash
# API health
curl https://api.example.com/api/v1/health

# Database health
curl https://api.example.com/api/v1/health/db

# Redis health
curl https://api.example.com/api/v1/health/redis

# Frontend
curl -I https://app.example.com
```

### Functional Tests

```bash
# Run E2E tests against production
npm run test:e2e:prod

# Run smoke tests
./scripts/smoke-tests.sh production
```

### Performance Tests

```bash
# Run load tests
k6 run tests/load/api-load-test.js

# Check response times
curl -w "@curl-format.txt" -o /dev/null -s https://api.example.com/api/v1/health
```

### Monitoring Checks

```bash
# Check Prometheus targets
curl https://prometheus.example.com/api/v1/targets

# Check Grafana dashboards
open https://grafana.example.com

# Check logs
kubectl logs -f deployment/backend -n microfinance-prod --tail=100
```

## Rollback Procedures

### Quick Rollback

```bash
# Rollback to previous version
kubectl rollout undo deployment/backend -n microfinance-prod
kubectl rollout undo deployment/frontend -n microfinance-prod

# Verify rollback
kubectl rollout status deployment/backend -n microfinance-prod
```

### Rollback to Specific Version

```bash
# List revision history
kubectl rollout history deployment/backend -n microfinance-prod

# Rollback to specific revision
kubectl rollout undo deployment/backend --to-revision=3 -n microfinance-prod
```

### Database Rollback

```bash
# Restore from backup
./scripts/restore-database.sh <backup-timestamp>

# Run down migrations
cd backend
npm run prisma:migrate:down
```

## Troubleshooting

### Pod Not Starting

```bash
# Check pod status
kubectl get pods -n microfinance-prod

# Describe pod
kubectl describe pod <pod-name> -n microfinance-prod

# Check logs
kubectl logs <pod-name> -n microfinance-prod

# Check events
kubectl get events -n microfinance-prod --sort-by='.lastTimestamp'
```

### Database Connection Issues

```bash
# Test database connectivity
kubectl run -it --rm debug --image=postgres:15 --restart=Never -- psql $DATABASE_URL

# Check database credentials
kubectl get secret db-credentials -n microfinance-prod -o yaml

# Check network policies
kubectl get networkpolicies -n microfinance-prod
```

### SSL Certificate Issues

```bash
# Check certificate status
kubectl get certificate -n microfinance-prod

# Describe certificate
kubectl describe certificate <cert-name> -n microfinance-prod

# Check cert-manager logs
kubectl logs -n cert-manager deployment/cert-manager
```

### High Memory/CPU Usage

```bash
# Check resource usage
kubectl top pods -n microfinance-prod

# Check resource limits
kubectl describe pod <pod-name> -n microfinance-prod | grep -A 5 "Limits"

# Scale deployment
kubectl scale deployment/backend --replicas=5 -n microfinance-prod
```

### Application Errors

```bash
# Check application logs
kubectl logs -f deployment/backend -n microfinance-prod --tail=1000

# Check error rate in monitoring
# Visit Grafana dashboard

# Check Sentry for errors
# Visit Sentry dashboard
```

## Maintenance

### Updating Dependencies

```bash
# Update npm packages
npm update

# Update Docker base images
docker pull node:20-alpine

# Rebuild and redeploy
./scripts/deploy.sh production
```

### Scaling

```bash
# Manual scaling
kubectl scale deployment/backend --replicas=10 -n microfinance-prod

# Enable autoscaling
kubectl autoscale deployment/backend --min=3 --max=10 --cpu-percent=70 -n microfinance-prod
```

### Backup Verification

```bash
# Test backup restoration
./scripts/test-backup-restore.sh

# Verify backup integrity
./scripts/verify-backups.sh
```

## Support

For deployment issues:
- Check logs: `kubectl logs -f deployment/backend -n microfinance-prod`
- Review monitoring: https://grafana.example.com
- Contact DevOps team: devops@example.com
- Emergency hotline: +1-XXX-XXX-XXXX

## Additional Resources

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Docker Documentation](https://docs.docker.com/)
- [Terraform Documentation](https://www.terraform.io/docs/)
- [AWS EKS Best Practices](https://aws.github.io/aws-eks-best-practices/)
- [GKE Best Practices](https://cloud.google.com/kubernetes-engine/docs/best-practices)
- [AKS Best Practices](https://docs.microsoft.com/en-us/azure/aks/best-practices)