# Operational Runbook

## Overview

This operational runbook provides procedures and guidelines for operating, maintaining, and troubleshooting the MicroFinance Platform in production.

## Table of Contents

1. [System Overview](#system-overview)
2. [Daily Operations](#daily-operations)
3. [Backup & Recovery](#backup--recovery)
4. [Database Operations](#database-operations)
5. [Monitoring & Alerting](#monitoring--alerting)
6. [Incident Management](#incident-management)
7. [Maintenance Procedures](#maintenance-procedures)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Emergency Procedures](#emergency-procedures)
10. [Contacts & Escalation](#contacts--escalation)

## System Overview

### Architecture Components

```
Production Environment:
├── Load Balancer (NGINX Ingress)
├── Application Tier
│   ├── Backend API (3+ replicas)
│   └── Frontend (3+ replicas)
├── Data Tier
│   ├── PostgreSQL (Primary + Read Replicas)
│   └── Redis (Cluster mode)
├── Storage Tier
│   └── S3-compatible Object Storage
└── Monitoring Stack
    ├── Prometheus
    ├── Grafana
    └── ELK Stack
```

### Service Dependencies

```mermaid
graph TD
    A[Load Balancer] --> B[Backend API]
    B --> C[PostgreSQL]
    B --> D[Redis]
    B --> E[S3 Storage]
    B --> F[Mobile Money APIs]
    B --> G[SMS Provider]
    H[Frontend] --> A
    I[Mobile App] --> A
    J[Monitoring] --> B
    J --> C
    J --> D
```

### Access Information

**Production URLs:**
- API: https://api.example.com
- Dashboard: https://app.example.com
- Monitoring: https://grafana.example.com
- Logs: https://kibana.example.com

**Credentials Location:**
- AWS Secrets Manager: `prod/microfinance/*`
- 1Password Vault: `Production Credentials`

## Daily Operations

### Morning Checklist (9:00 AM)

```bash
#!/bin/bash
# scripts/daily-health-check.sh

echo "=== Daily Health Check ==="
echo "Date: $(date)"

# 1. Check system health
echo "\n1. Checking system health..."
curl -s https://api.example.com/api/v1/health | jq

# 2. Check database connections
echo "\n2. Checking database..."
curl -s https://api.example.com/api/v1/health/db | jq

# 3. Check Redis
echo "\n3. Checking Redis..."
curl -s https://api.example.com/api/v1/health/redis | jq

# 4. Check pod status
echo "\n4. Checking Kubernetes pods..."
kubectl get pods -n microfinance-prod

# 5. Check recent errors
echo "\n5. Checking recent errors..."
kubectl logs -n microfinance-prod deployment/backend --since=24h | grep ERROR | tail -20

# 6. Check disk usage
echo "\n6. Checking disk usage..."
kubectl exec -n microfinance-prod deployment/backend -- df -h

# 7. Check database size
echo "\n7. Checking database size..."
psql $DATABASE_URL -c "SELECT pg_size_pretty(pg_database_size('microfinance_prod'));"

# 8. Check backup status
echo "\n8. Checking last backup..."
aws s3 ls s3://microfinance-backups/ --recursive | sort | tail -5

# 9. Check certificate expiry
echo "\n9. Checking SSL certificates..."
echo | openssl s_client -servername api.example.com -connect api.example.com:443 2>/dev/null | openssl x509 -noout -dates

# 10. Check monitoring alerts
echo "\n10. Checking active alerts..."
curl -s https://prometheus.example.com/api/v1/alerts | jq '.data.alerts[] | select(.state=="firing")'

echo "\n=== Health Check Complete ==="
```

### Evening Checklist (6:00 PM)

```bash
#!/bin/bash
# scripts/daily-summary.sh

echo "=== Daily Summary ==="
echo "Date: $(date)"

# 1. Transaction volume
echo "\n1. Today's transaction volume..."
psql $DATABASE_URL -c "
  SELECT 
    COUNT(*) as total_transactions,
    SUM(amount) as total_amount,
    transaction_type
  FROM transactions
  WHERE DATE(created_at) = CURRENT_DATE
  GROUP BY transaction_type;
"

# 2. New members
echo "\n2. New members today..."
psql $DATABASE_URL -c "
  SELECT COUNT(*) as new_members
  FROM members
  WHERE DATE(created_at) = CURRENT_DATE;
"

# 3. Loan applications
echo "\n3. Loan applications today..."
psql $DATABASE_URL -c "
  SELECT 
    status,
    COUNT(*) as count
  FROM loans
  WHERE DATE(created_at) = CURRENT_DATE
  GROUP BY status;
"

# 4. System performance
echo "\n4. Average response time..."
curl -s 'https://prometheus.example.com/api/v1/query?query=avg(http_request_duration_seconds)' | jq

# 5. Error rate
echo "\n5. Error rate..."
curl -s 'https://prometheus.example.com/api/v1/query?query=rate(http_requests_total{status=~"5.."}[24h])' | jq

echo "\n=== Summary Complete ==="
```

## Backup & Recovery

### Backup Strategy

**Automated Backups:**
- **Database**: Daily full backup at 2:00 AM UTC
- **Incremental**: WAL archiving every 15 minutes
- **Retention**: 30 days for daily, 90 days for monthly
- **Location**: S3 bucket with versioning enabled

### Database Backup

#### Manual Backup

```bash
#!/bin/bash
# scripts/backup-database.sh

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="microfinance_backup_${TIMESTAMP}.sql.gz"
S3_BUCKET="s3://microfinance-backups/manual"

echo "Starting database backup..."

# Create backup
pg_dump $DATABASE_URL | gzip > /tmp/$BACKUP_FILE

# Upload to S3
aws s3 cp /tmp/$BACKUP_FILE $S3_BUCKET/$BACKUP_FILE

# Verify upload
if aws s3 ls $S3_BUCKET/$BACKUP_FILE; then
  echo "Backup successful: $BACKUP_FILE"
  rm /tmp/$BACKUP_FILE
else
  echo "Backup failed!"
  exit 1
fi

# Test backup integrity
echo "Testing backup integrity..."
gunzip -t /tmp/$BACKUP_FILE

echo "Backup complete and verified!"
```

#### Automated Backup (CronJob)

```yaml
# infra/kubernetes/jobs/backup-cronjob.yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: database-backup
  namespace: microfinance-prod
spec:
  schedule: "0 2 * * *" # 2 AM daily
  successfulJobsHistoryLimit: 7
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      template:
        spec:
          containers:
          - name: backup
            image: postgres:15
            env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: db-credentials
                  key: url
            - name: AWS_ACCESS_KEY_ID
              valueFrom:
                secretKeyRef:
                  name: aws-credentials
                  key: access-key-id
            - name: AWS_SECRET_ACCESS_KEY
              valueFrom:
                secretKeyRef:
                  name: aws-credentials
                  key: secret-access-key
            command:
            - /bin/bash
            - -c
            - |
              TIMESTAMP=$(date +%Y%m%d_%H%M%S)
              BACKUP_FILE="backup_${TIMESTAMP}.sql.gz"
              
              pg_dump $DATABASE_URL | gzip > /tmp/$BACKUP_FILE
              aws s3 cp /tmp/$BACKUP_FILE s3://microfinance-backups/daily/$BACKUP_FILE
              
              echo "Backup complete: $BACKUP_FILE"
          restartPolicy: OnFailure
```

### Database Restore

#### Full Restore

```bash
#!/bin/bash
# scripts/restore-database.sh

if [ -z "$1" ]; then
  echo "Usage: $0 <backup-file>"
  echo "Example: $0 backup_20240101_020000.sql.gz"
  exit 1
fi

BACKUP_FILE=$1
S3_BUCKET="s3://microfinance-backups"

echo "WARNING: This will restore the database from backup!"
echo "Backup file: $BACKUP_FILE"
read -p "Are you sure? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
  echo "Restore cancelled"
  exit 0
fi

# Download backup
echo "Downloading backup..."
aws s3 cp $S3_BUCKET/$BACKUP_FILE /tmp/$BACKUP_FILE

# Stop application
echo "Stopping application..."
kubectl scale deployment/backend --replicas=0 -n microfinance-prod

# Drop existing connections
echo "Dropping existing connections..."
psql $DATABASE_URL -c "
  SELECT pg_terminate_backend(pid)
  FROM pg_stat_activity
  WHERE datname = 'microfinance_prod' AND pid <> pg_backend_pid();
"

# Restore database
echo "Restoring database..."
gunzip -c /tmp/$BACKUP_FILE | psql $DATABASE_URL

# Verify restore
echo "Verifying restore..."
psql $DATABASE_URL -c "SELECT COUNT(*) FROM members;"

# Start application
echo "Starting application..."
kubectl scale deployment/backend --replicas=3 -n microfinance-prod

# Cleanup
rm /tmp/$BACKUP_FILE

echo "Restore complete!"
```

#### Point-in-Time Recovery (PITR)

```bash
#!/bin/bash
# scripts/pitr-restore.sh

TARGET_TIME=$1 # Format: 2024-01-01 12:00:00

if [ -z "$TARGET_TIME" ]; then
  echo "Usage: $0 'YYYY-MM-DD HH:MM:SS'"
  exit 1
fi

echo "Performing Point-in-Time Recovery to: $TARGET_TIME"

# Find base backup before target time
BASE_BACKUP=$(aws s3 ls s3://microfinance-backups/daily/ | \
  awk '{print $4}' | \
  grep -E "backup_[0-9]{8}_[0-9]{6}.sql.gz" | \
  sort | \
  awk -v target="$TARGET_TIME" '$0 < target {last=$0} END {print last}')

echo "Using base backup: $BASE_BACKUP"

# Download base backup
aws s3 cp s3://microfinance-backups/daily/$BASE_BACKUP /tmp/base_backup.sql.gz

# Restore base backup
gunzip -c /tmp/base_backup.sql.gz | psql $DATABASE_URL

# Apply WAL files up to target time
echo "Applying WAL files..."
# Implementation depends on your WAL archiving setup

echo "PITR complete!"
```

### File Backup

```bash
#!/bin/bash
# scripts/backup-files.sh

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="files_backup_${TIMESTAMP}.tar.gz"

echo "Backing up uploaded files..."

# Sync S3 bucket to backup location
aws s3 sync s3://microfinance-uploads s3://microfinance-backups/files/$TIMESTAMP/ \
  --storage-class GLACIER

echo "File backup complete!"
```

## Database Operations

### Database Migrations

#### Running Migrations

```bash
#!/bin/bash
# scripts/run-migrations.sh

echo "Running database migrations..."

# Get backend pod
POD=$(kubectl get pod -n microfinance-prod -l app=backend -o jsonpath='{.items[0].metadata.name}')

# Create backup before migration
echo "Creating pre-migration backup..."
./scripts/backup-database.sh

# Run migrations
echo "Running migrations..."
kubectl exec -it $POD -n microfinance-prod -- npm run prisma:migrate:deploy

# Verify migrations
echo "Verifying migrations..."
kubectl exec -it $POD -n microfinance-prod -- npm run prisma:migrate:status

echo "Migrations complete!"
```

#### Rolling Back Migrations

```bash
#!/bin/bash
# scripts/rollback-migration.sh

MIGRATION_NAME=$1

if [ -z "$MIGRATION_NAME" ]; then
  echo "Usage: $0 <migration-name>"
  exit 1
fi

echo "Rolling back migration: $MIGRATION_NAME"

# Get backend pod
POD=$(kubectl get pod -n microfinance-prod -l app=backend -o jsonpath='{.items[0].metadata.name}')

# Rollback migration
kubectl exec -it $POD -n microfinance-prod -- \
  npx prisma migrate resolve --rolled-back $MIGRATION_NAME

echo "Rollback complete!"
```

### Database Maintenance

#### Vacuum and Analyze

```bash
#!/bin/bash
# scripts/vacuum-database.sh

echo "Running VACUUM ANALYZE..."

psql $DATABASE_URL << EOF
-- Vacuum all tables
VACUUM ANALYZE;

-- Check table bloat
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) AS external_size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
LIMIT 10;
EOF

echo "Vacuum complete!"
```

#### Reindex

```bash
#!/bin/bash
# scripts/reindex-database.sh

echo "Reindexing database..."

psql $DATABASE_URL << EOF
-- Reindex all tables
REINDEX DATABASE microfinance_prod;

-- Check index usage
SELECT
  schemaname,
  tablename,
  indexname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;
EOF

echo "Reindex complete!"
```

### Database Performance Tuning

```sql
-- scripts/performance-tuning.sql

-- Check slow queries
SELECT
  query,
  calls,
  total_time,
  mean_time,
  max_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 20;

-- Check table sizes
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS total_size,
  pg_size_pretty(pg_relation_size(schemaname||'.'||tablename)) AS table_size,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) AS index_size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check index usage
SELECT
  schemaname,
  tablename,
  indexname,
  idx_scan,
  pg_size_pretty(pg_relation_size(indexrelid)) AS index_size
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan ASC;

-- Check cache hit ratio
SELECT
  'cache hit rate' AS metric,
  ROUND(sum(heap_blks_hit) / (sum(heap_blks_hit) + sum(heap_blks_read)) * 100, 2) AS percentage
FROM pg_statio_user_tables;
```

## Monitoring & Alerting

### Key Metrics

**Application Metrics:**
- Request rate (requests/second)
- Response time (p50, p95, p99)
- Error rate (%)
- Active connections
- Queue depth

**Infrastructure Metrics:**
- CPU usage (%)
- Memory usage (%)
- Disk usage (%)
- Network I/O
- Pod restarts

**Business Metrics:**
- Daily transactions
- Active loans
- New members
- Transaction volume
- System uptime

### Grafana Dashboards

**System Overview Dashboard:**
```
https://grafana.example.com/d/system-overview
```

**Application Performance Dashboard:**
```
https://grafana.example.com/d/app-performance
```

**Business Metrics Dashboard:**
```
https://grafana.example.com/d/business-metrics
```

### Alert Rules

```yaml
# infra/kubernetes/monitoring/alert-rules.yaml
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: microfinance-alerts
  namespace: microfinance-prod
spec:
  groups:
  - name: application
    interval: 30s
    rules:
    - alert: HighErrorRate
      expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
      for: 5m
      labels:
        severity: critical
      annotations:
        summary: "High error rate detected"
        description: "Error rate is {{ $value }} (threshold: 0.05)"
    
    - alert: HighResponseTime
      expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 1
      for: 5m
      labels:
        severity: warning
      annotations:
        summary: "High response time detected"
        description: "95th percentile response time is {{ $value }}s"
    
    - alert: PodCrashLooping
      expr: rate(kube_pod_container_status_restarts_total[15m]) > 0
      for: 5m
      labels:
        severity: critical
      annotations:
        summary: "Pod is crash looping"
        description: "Pod {{ $labels.pod }} is restarting frequently"
  
  - name: database
    interval: 30s
    rules:
    - alert: DatabaseDown
      expr: up{job="postgres"} == 0
      for: 1m
      labels:
        severity: critical
      annotations:
        summary: "Database is down"
        description: "PostgreSQL database is not responding"
    
    - alert: HighDatabaseConnections
      expr: pg_stat_database_numbackends > 80
      for: 5m
      labels:
        severity: warning
      annotations:
        summary: "High database connections"
        description: "Database has {{ $value }} active connections"
    
    - alert: DatabaseDiskUsage
      expr: (pg_database_size_bytes / pg_settings_max_wal_size_bytes) > 0.8
      for: 5m
      labels:
        severity: warning
      annotations:
        summary: "High database disk usage"
        description: "Database disk usage is {{ $value }}%"
```

### Log Analysis

```bash
#!/bin/bash
# scripts/analyze-logs.sh

echo "=== Log Analysis ==="

# Error summary
echo "\n1. Error summary (last 24h):"
kubectl logs -n microfinance-prod deployment/backend --since=24h | \
  grep ERROR | \
  awk '{print $NF}' | \
  sort | uniq -c | sort -rn | head -10

# Slow queries
echo "\n2. Slow queries (>1s):"
kubectl logs -n microfinance-prod deployment/backend --since=24h | \
  grep "Query took" | \
  awk '$NF > 1000 {print}' | \
  head -10

# Failed login attempts
echo "\n3. Failed login attempts:"
kubectl logs -n microfinance-prod deployment/backend --since=24h | \
  grep "Failed login" | \
  wc -l

# API endpoint usage
echo "\n4. Top API endpoints:"
kubectl logs -n microfinance-prod deployment/backend --since=24h | \
  grep "GET\|POST\|PUT\|DELETE" | \
  awk '{print $2, $3}' | \
  sort | uniq -c | sort -rn | head -10

echo "\n=== Analysis Complete ==="
```

## Incident Management

### Incident Response Process

```mermaid
graph TD
    A[Incident Detected] --> B{Severity?}
    B -->|P1 Critical| C[Page On-Call]
    B -->|P2 High| D[Notify Team]
    B -->|P3 Medium| E[Create Ticket]
    C --> F[Assess Impact]
    D --> F
    E --> F
    F --> G[Contain Incident]
    G --> H[Investigate]
    H --> I[Resolve]
    I --> J[Verify Fix]
    J --> K[Post-Mortem]
    K --> L[Implement Preventive Measures]
```

### Common Incidents

#### High CPU Usage

```bash
# Identify high CPU pods
kubectl top pods -n microfinance-prod --sort-by=cpu

# Check pod details
kubectl describe pod <pod-name> -n microfinance-prod

# Check application logs
kubectl logs <pod-name> -n microfinance-prod --tail=100

# Scale up if needed
kubectl scale deployment/backend --replicas=5 -n microfinance-prod

# Investigate slow queries
psql $DATABASE_URL -c "
  SELECT pid, query, state, wait_event_type, wait_event
  FROM pg_stat_activity
  WHERE state != 'idle'
  ORDER BY query_start;
"
```

#### High Memory Usage

```bash
# Check memory usage
kubectl top pods -n microfinance-prod --sort-by=memory

# Check for memory leaks
kubectl logs <pod-name> -n microfinance-prod | grep "Out of memory"

# Restart pod if needed
kubectl delete pod <pod-name> -n microfinance-prod

# Increase memory limits if necessary
kubectl edit deployment/backend -n microfinance-prod
```

#### Database Connection Pool Exhausted

```bash
# Check active connections
psql $DATABASE_URL -c "
  SELECT count(*), state
  FROM pg_stat_activity
  GROUP BY state;
"

# Kill idle connections
psql $DATABASE_URL -c "
  SELECT pg_terminate_backend(pid)
  FROM pg_stat_activity
  WHERE state = 'idle'
  AND state_change < NOW() - INTERVAL '10 minutes';
"

# Increase connection pool size
kubectl edit configmap backend-config -n microfinance-prod
```

## Emergency Procedures

### Complete System Outage

```bash
#!/bin/bash
# scripts/emergency-restore.sh

echo "=== EMERGENCY SYSTEM RESTORE ==="

# 1. Check infrastructure
echo "1. Checking infrastructure..."
kubectl get nodes
kubectl get pods -n microfinance-prod

# 2. Check database
echo "2. Checking database..."
psql $DATABASE_URL -c "SELECT 1;"

# 3. Restore from backup if needed
if [ $? -ne 0 ]; then
  echo "Database is down! Restoring from backup..."
  ./scripts/restore-database.sh latest
fi

# 4. Restart all services
echo "3. Restarting services..."
kubectl rollout restart deployment/backend -n microfinance-prod
kubectl rollout restart deployment/frontend -n microfinance-prod

# 5. Wait for services to be ready
echo "4. Waiting for services..."
kubectl wait --for=condition=ready pod -l app=backend -n microfinance-prod --timeout=300s

# 6. Verify system health
echo "5. Verifying system health..."
curl -f https://api.example.com/api/v1/health

echo "=== RESTORE COMPLETE ==="
```

### Data Corruption

```bash
#!/bin/bash
# scripts/handle-data-corruption.sh

echo "=== HANDLING DATA CORRUPTION ==="

# 1. Stop writes
echo "1. Stopping application..."
kubectl scale deployment/backend --replicas=0 -n microfinance-prod

# 2. Backup current state
echo "2. Backing up current state..."
./scripts/backup-database.sh

# 3. Assess corruption
echo "3. Assessing corruption..."
psql $DATABASE_URL << EOF
-- Check for corruption
SELECT * FROM pg_stat_database WHERE datname = 'microfinance_prod';

-- Verify table integrity
\dt
EOF

# 4. Restore from last known good backup
echo "4. Restoring from backup..."
read -p "Enter backup file to restore: " BACKUP_FILE
./scripts/restore-database.sh $BACKUP_FILE

# 5. Verify data integrity
echo "5. Verifying data integrity..."
psql $DATABASE_URL -c "SELECT COUNT(*) FROM members;"
psql $DATABASE_URL -c "SELECT COUNT(*) FROM transactions;"

# 6. Restart application
echo "6. Restarting application..."
kubectl scale deployment/backend --replicas=3 -n microfinance-prod

echo "=== RECOVERY COMPLETE ==="
```

### Security Breach

```bash
#!/bin/bash
# scripts/security-breach-response.sh

echo "=== SECURITY BREACH RESPONSE ==="

# 1. Isolate affected systems
echo "1. Isolating systems..."
kubectl scale deployment/backend --replicas=0 -n microfinance-prod

# 2. Preserve evidence
echo "2. Preserving evidence..."
kubectl logs -n microfinance-prod deployment/backend --all-containers=true > /tmp/breach-logs-$(date +%Y%m%d_%H%M%S).log

# 3. Backup current state
echo "3. Backing up current state..."
./scripts/backup-database.sh

# 4. Rotate all credentials
echo "4. Rotating credentials..."
# Rotate database password
# Rotate API keys
# Rotate JWT secrets

# 5. Notify stakeholders
echo "5. Notifying stakeholders..."
# Send notifications

# 6. Begin investigation
echo "6. Investigation required - contact security team"

echo "=== INITIAL RESPONSE COMPLETE ==="
```

## Contacts & Escalation

### On-Call Schedule

**Primary On-Call:**
- Week 1-2: Engineer A (+1-XXX-XXX-XXXX)
- Week 3-4: Engineer B (+1-XXX-XXX-XXXX)

**Secondary On-Call:**
- DevOps Lead (+1-XXX-XXX-XXXX)

### Escalation Matrix

| Severity | Response Time | Escalation Path |
|----------|---------------|-----------------|
| P1 (Critical) | Immediate | On-Call → DevOps Lead → CTO |
| P2 (High) | 1 hour | On-Call → Team Lead |
| P3 (Medium) | 4 hours | On-Call → Team |
| P4 (Low) | 24 hours | Team |

### Contact List

**Technical Contacts:**
- DevOps Team: devops@example.com
- Backend Team: backend@example.com
- Frontend Team: frontend@example.com
- Security Team: security@example.com

**Business Contacts:**
- Product Manager: pm@example.com
- Customer Support: support@example.com
- Compliance: compliance@example.com

**Vendor Contacts:**
- AWS Support: +1-XXX-XXX-XXXX
- Database Support: +1-XXX-XXX-XXXX
- Mobile Money Providers: See integration docs

## Appendix

### Useful Commands

```bash
# Check pod status
kubectl get pods -n microfinance-prod

# View pod logs
kubectl logs -f deployment/backend -n microfinance-prod

# Execute command in pod
kubectl exec -it <pod-name> -n microfinance-prod -- /bin/bash

# Port forward to service
kubectl port-forward svc/backend 3000:3000 -n microfinance-prod

# Check resource usage
kubectl top pods -n microfinance-prod
kubectl top nodes

# Scale deployment
kubectl scale deployment/backend --replicas=5 -n microfinance-prod

# Restart deployment
kubectl rollout restart deployment/backend -n microfinance-prod

# Check rollout status
kubectl rollout status deployment/backend -n microfinance-prod

# View deployment history
kubectl rollout history deployment/backend -n microfinance-prod

# Rollback deployment
kubectl rollout undo deployment/backend -n microfinance-prod
```

### Maintenance Windows

**Scheduled Maintenance:**
- Day: Sunday
- Time: 2:00 AM - 4:00 AM UTC
- Frequency: Monthly (first Sunday)
- Notification: 7 days advance notice

**Emergency Maintenance:**
- Approval: CTO or DevOps Lead
- Notification: Immediate
- Duration: As needed

---

**Document Version**: 1.0  
**Last Updated**: 2024-01-01  
**Next Review**: 2024-04-01  
**Owner**: DevOps Team