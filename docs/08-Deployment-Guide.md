# Guía de Despliegue y Operaciones
## Ecosistema OffMarketXchange + Agent On Call

**Versión:** 1.0  
**Fecha:** 23 de Octubre de 2025  
**Audience:** DevOps Team, SRE

---

## 1. Ambientes

### 1.1 Descripción de Ambientes

| Ambiente | Propósito | URL | Datos |
|----------|-----------|-----|-------|
| **Development** | Desarrollo local | localhost:3000 | Datos de prueba |
| **Staging** | Testing pre-producción | staging-api.omx.com | Copia de producción (anonimizada) |
| **Production** | Usuarios reales | api.omx.com | Datos reales |

---

### 1.2 Configuración por Ambiente

**Development (.env.development):**
```bash
NODE_ENV=development
LOG_LEVEL=debug

# URLs locales
API_GATEWAY_URL=http://localhost:3000
AUTH_SERVICE_URL=http://localhost:3001

# Base de datos local
DATABASE_URL=postgresql://postgres:password@localhost:5432/omx_dev

# API keys de prueba
STRIPE_SECRET_KEY=sk_test_...
SENDGRID_API_KEY=test_key
```

**Staging (.env.staging):**
```bash
NODE_ENV=staging
LOG_LEVEL=info

# URLs de staging
API_GATEWAY_URL=https://staging-api.omx.com
AUTH_SERVICE_URL=http://auth-service:3001

# Base de datos de staging (RDS)
DATABASE_URL=postgresql://omx_user:${DB_PASSWORD}@staging-db.xxx.rds.amazonaws.com:5432/omx_staging

# API keys de prueba
STRIPE_SECRET_KEY=sk_test_...
```

**Production (.env.production):**
```bash
NODE_ENV=production
LOG_LEVEL=warn

# URLs de producción
API_GATEWAY_URL=https://api.omx.com
AUTH_SERVICE_URL=http://auth-service:3001

# Base de datos de producción (RDS Multi-AZ)
DATABASE_URL=postgresql://omx_user:${DB_PASSWORD}@prod-db.xxx.rds.amazonaws.com:5432/omx_prod

# API keys reales
STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY_PROD}
SENDGRID_API_KEY=${SENDGRID_API_KEY_PROD}
TWILIO_AUTH_TOKEN=${TWILIO_AUTH_TOKEN_PROD}
```

---

## 2. Infraestructura AWS

### 2.1 Arquitectura de Alto Nivel

```
┌────────────────────────────────────────────────────────────────┐
│                          Internet                              │
└──────────────┬─────────────────────────────────────────────────┘
               │
┌──────────────▼─────────────┐
│   Route 53 (DNS)           │
│   api.omx.com              │
└──────────────┬─────────────┘
               │
┌──────────────▼─────────────┐
│   CloudFront (CDN)         │
│   + AWS WAF                │
└──────────────┬─────────────┘
               │
┌──────────────▼─────────────────────────────────┐
│   Application Load Balancer (ALB)             │
│   Public Subnet (us-east-1a, us-east-1b)      │
└──────────────┬─────────────────────────────────┘
               │
┌──────────────▼─────────────────────────────────┐
│   EKS Cluster (Kubernetes)                     │
│   Private Subnet                               │
│   ┌─────────────────────────────────────────┐  │
│   │  API Gateway Pod (3 replicas)          │  │
│   │  Auth Service Pod (2 replicas)         │  │
│   │  Property Service Pod (3 replicas)     │  │
│   │  Dispatch-GPS Service Pod (5 replicas) │  │
│   │  ... (otros servicios)                 │  │
│   └─────────────────────────────────────────┘  │
└──────────────┬─────────────────────────────────┘
               │
┌──────────────▼─────────────────────────────────┐
│   Data Layer (Private Subnet)                  │
│   ┌──────────────┐  ┌──────────────┐          │
│   │ RDS Postgres │  │ ElastiCache  │          │
│   │ (Multi-AZ)   │  │ (Redis)      │          │
│   └──────────────┘  └──────────────┘          │
│   ┌──────────────┐                             │
│   │ DocumentDB   │                             │
│   │ (MongoDB)    │                             │
│   └──────────────┘                             │
└────────────────────────────────────────────────┘
```

---

### 2.2 Recursos AWS Requeridos

**Compute:**
- **EKS Cluster:** 1 cluster con 3-10 nodos (t3.medium)
- **Auto Scaling Group:** Min 3, Max 10, Target 70% CPU

**Database:**
- **RDS PostgreSQL 15:** db.t3.medium, Multi-AZ, 100GB SSD
- **ElastiCache Redis:** cache.t3.micro, 2 nodos
- **DocumentDB:** db.t3.medium, 3 nodos (replica set)

**Storage:**
- **S3 Buckets:**
  - `omx-property-photos` (imágenes de propiedades)
  - `omx-documents` (licencias, IDs)
  - `omx-reports` (Property Pulse PDFs)
  - `omx-backups` (backups de DB)

**Networking:**
- **VPC:** 1 VPC con 6 subnets (3 públicas, 3 privadas)
- **NAT Gateway:** 2 (para alta disponibilidad)
- **Application Load Balancer:** 1

**Security:**
- **Secrets Manager:** Almacenamiento de credenciales
- **KMS:** Encriptación de datos
- **WAF:** Web Application Firewall
- **Certificate Manager:** Certificados SSL/TLS

**Monitoring:**
- **CloudWatch:** Logs y métricas
- **CloudTrail:** Auditoría de API calls

---

## 3. Despliegue Local (Desarrollo)

### 3.1 Prerrequisitos

```bash
# Verificar instalaciones
node --version  # v18.0.0 o superior
npm --version   # v9.0.0 o superior
docker --version  # v24.0.0 o superior
docker-compose --version  # v2.20.0 o superior
```

---

### 3.2 Pasos de Instalación

**1. Clonar repositorio:**
```bash
git clone https://github.com/omx/off-market-exchange.git
cd off-market-exchange
```

**2. Configurar variables de entorno:**
```bash
cp .env.example .env

# Editar .env con tus valores
# Al menos necesitas configurar:
# - JWT_SECRET (generar uno seguro)
# - STRIPE_SECRET_KEY (usar clave de prueba)
# - SENDGRID_API_KEY (crear cuenta gratis)
```

**3. Iniciar servicios con Docker:**
```bash
# Construir y ejecutar todos los servicios
docker-compose up --build

# O en background
docker-compose up -d --build
```

**4. Inicializar base de datos:**
```bash
# El script init-db.sql se ejecuta automáticamente
# Para ejecutar migraciones manualmente:
cd services/auth-service
npm run migrate

cd ../user-service
npm run migrate

# ... para cada servicio
```

**5. Verificar que servicios están corriendo:**
```bash
# Ver logs
docker-compose logs -f

# Verificar health checks
curl http://localhost:3001/health  # Auth Service
curl http://localhost:3002/health  # User Service
curl http://localhost:3003/health  # Property Service
```

---

### 3.3 Desarrollo Local (sin Docker)

**Iniciar servicios individualmente:**
```bash
# Terminal 1: PostgreSQL + Redis + MongoDB
docker-compose up postgres redis mongodb

# Terminal 2: Auth Service
cd services/auth-service
npm install
npm run dev

# Terminal 3: Property Service
cd services/property-service
npm install
npm run dev

# ... y así para cada servicio
```

---

## 4. Despliegue en AWS (Staging/Production)

### 4.1 Configuración Inicial de AWS

**1. Crear VPC:**
```bash
# Usar Terraform
cd infrastructure/terraform

terraform init
terraform plan -var-file=staging.tfvars
terraform apply -var-file=staging.tfvars
```

**Terraform: VPC Configuration (infrastructure/terraform/vpc.tf):**
```hcl
resource "aws_vpc" "omx_vpc" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "omx-vpc-${var.environment}"
  }
}

resource "aws_subnet" "public" {
  count             = 3
  vpc_id            = aws_vpc.omx_vpc.id
  cidr_block        = "10.0.${count.index + 1}.0/24"
  availability_zone = data.aws_availability_zones.available.names[count.index]
  
  map_public_ip_on_launch = true

  tags = {
    Name = "omx-public-subnet-${count.index + 1}"
  }
}

resource "aws_subnet" "private" {
  count             = 3
  vpc_id            = aws_vpc.omx_vpc.id
  cidr_block        = "10.0.${count.index + 10}.0/24"
  availability_zone = data.aws_availability_zones.available.names[count.index]

  tags = {
    Name = "omx-private-subnet-${count.index + 1}"
  }
}
```

---

**2. Crear EKS Cluster:**
```hcl
# infrastructure/terraform/eks.tf
resource "aws_eks_cluster" "omx_cluster" {
  name     = "omx-cluster-${var.environment}"
  role_arn = aws_iam_role.eks_cluster_role.arn
  version  = "1.28"

  vpc_config {
    subnet_ids = concat(
      aws_subnet.public[*].id,
      aws_subnet.private[*].id
    )
    endpoint_private_access = true
    endpoint_public_access  = true
  }

  depends_on = [
    aws_iam_role_policy_attachment.eks_cluster_policy
  ]
}

resource "aws_eks_node_group" "omx_nodes" {
  cluster_name    = aws_eks_cluster.omx_cluster.name
  node_group_name = "omx-nodes"
  node_role_arn   = aws_iam_role.eks_node_role.arn
  subnet_ids      = aws_subnet.private[*].id

  scaling_config {
    desired_size = 3
    max_size     = 10
    min_size     = 2
  }

  instance_types = ["t3.medium"]

  update_config {
    max_unavailable = 1
  }
}
```

---

**3. Crear RDS PostgreSQL:**
```hcl
# infrastructure/terraform/rds.tf
resource "aws_db_instance" "omx_postgres" {
  identifier           = "omx-postgres-${var.environment}"
  engine               = "postgres"
  engine_version       = "15.4"
  instance_class       = "db.t3.medium"
  allocated_storage    = 100
  storage_type         = "gp3"
  storage_encrypted    = true
  
  db_name  = "omx_platform"
  username = "omx_admin"
  password = random_password.db_password.result
  
  multi_az               = var.environment == "production"
  backup_retention_period = 30
  backup_window          = "03:00-04:00"
  maintenance_window     = "Mon:04:00-Mon:05:00"
  
  vpc_security_group_ids = [aws_security_group.rds_sg.id]
  db_subnet_group_name   = aws_db_subnet_group.omx_subnet_group.name
  
  skip_final_snapshot = var.environment != "production"
  
  tags = {
    Name = "omx-postgres-${var.environment}"
  }
}

# Generar password aleatorio
resource "random_password" "db_password" {
  length  = 32
  special = true
}

# Guardar en Secrets Manager
resource "aws_secretsmanager_secret" "db_password" {
  name = "omx/db/password-${var.environment}"
}

resource "aws_secretsmanager_secret_version" "db_password" {
  secret_id     = aws_secretsmanager_secret.db_password.id
  secret_string = random_password.db_password.result
}
```

---

### 4.2 Deploy de Microservicios

**1. Build de Docker Images:**
```bash
# Autenticarse en ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com

# Build y push de cada servicio
cd services/auth-service
docker build -t omx/auth-service:v1.0.0 .
docker tag omx/auth-service:v1.0.0 123456789.dkr.ecr.us-east-1.amazonaws.com/omx/auth-service:v1.0.0
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/omx/auth-service:v1.0.0

# Repetir para cada servicio
```

---

**2. Deploy en Kubernetes:**
```bash
# Configurar kubectl para EKS
aws eks update-kubeconfig --name omx-cluster-production --region us-east-1

# Crear namespace
kubectl create namespace omx-production

# Crear secrets
kubectl create secret generic db-secrets \
  --from-literal=auth-db-url=$DATABASE_URL_AUTH \
  --from-literal=users-db-url=$DATABASE_URL_USERS \
  -n omx-production

kubectl create secret generic api-keys \
  --from-literal=jwt-secret=$JWT_SECRET \
  --from-literal=stripe-key=$STRIPE_SECRET_KEY \
  --from-literal=sendgrid-key=$SENDGRID_API_KEY \
  -n omx-production

# Deploy de servicios
kubectl apply -f k8s/auth-service.yaml -n omx-production
kubectl apply -f k8s/property-service.yaml -n omx-production
# ... para cada servicio
```

---

**3. Ejemplo de Deployment YAML:**
```yaml
# k8s/property-service.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: property-service
  namespace: omx-production
  labels:
    app: property-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: property-service
  template:
    metadata:
      labels:
        app: property-service
    spec:
      containers:
      - name: property-service
        image: 123456789.dkr.ecr.us-east-1.amazonaws.com/omx/property-service:v1.0.0
        ports:
        - containerPort: 3003
        env:
        - name: NODE_ENV
          value: "production"
        - name: PORT
          value: "3003"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: property-db-url
        - name: REDIS_URL
          value: "redis://redis-service.omx-production.svc.cluster.local:6379"
        resources:
          limits:
            memory: "512Mi"
            cpu: "500m"
          requests:
            memory: "256Mi"
            cpu: "250m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3003
          initialDelaySeconds: 30
          periodSeconds: 10
          timeoutSeconds: 5
          failureThreshold: 3
        readinessProbe:
          httpGet:
            path: /health
            port: 3003
          initialDelaySeconds: 5
          periodSeconds: 5
          timeoutSeconds: 3
          failureThreshold: 3
---
apiVersion: v1
kind: Service
metadata:
  name: property-service
  namespace: omx-production
spec:
  type: ClusterIP
  selector:
    app: property-service
  ports:
  - protocol: TCP
    port: 3003
    targetPort: 3003
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: property-service-hpa
  namespace: omx-production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: property-service
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

---

### 4.3 Ingress Controller (NGINX)

```yaml
# k8s/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: omx-ingress
  namespace: omx-production
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/rate-limit: "100"
spec:
  tls:
  - hosts:
    - api.omx.com
    secretName: omx-tls-cert
  rules:
  - host: api.omx.com
    http:
      paths:
      - path: /auth
        pathType: Prefix
        backend:
          service:
            name: auth-service
            port:
              number: 3001
      - path: /users
        pathType: Prefix
        backend:
          service:
            name: user-service
            port:
              number: 3002
      - path: /properties
        pathType: Prefix
        backend:
          service:
            name: property-service
            port:
              number: 3003
      # ... otros servicios
```

---

## 5. CI/CD Pipeline

### 5.1 GitHub Actions Workflow

```yaml
# .github/workflows/deploy-production.yml
name: Deploy to Production

on:
  push:
    branches: [main]
    paths:
      - 'services/**'

env:
  AWS_REGION: us-east-1
  EKS_CLUSTER: omx-cluster-production

jobs:
  test:
    name: Run Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: |
          cd services/auth-service && npm ci
          cd ../property-service && npm ci
      
      - name: Run unit tests
        run: |
          cd services/auth-service && npm test
          cd ../property-service && npm test
      
      - name: Run linting
        run: |
          cd services/auth-service && npm run lint
          cd ../property-service && npm run lint

  build-and-push:
    name: Build and Push Docker Images
    needs: test
    runs-on: ubuntu-latest
    strategy:
      matrix:
        service: 
          - auth-service
          - user-service
          - property-service
          - compliance-service
          - dispatch-gps-service
          - notification-service
          - payment-service
          - crm-integration-service
    steps:
      - uses: actions/checkout@v3
      
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ env.AWS_REGION }}
      
      - name: Login to Amazon ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v1
      
      - name: Build, tag, and push image
        env:
          ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
          IMAGE_TAG: ${{ github.sha }}
        run: |
          cd services/${{ matrix.service }}
          docker build -t $ECR_REGISTRY/${{ matrix.service }}:$IMAGE_TAG .
          docker tag $ECR_REGISTRY/${{ matrix.service }}:$IMAGE_TAG $ECR_REGISTRY/${{ matrix.service }}:latest
          docker push $ECR_REGISTRY/${{ matrix.service }}:$IMAGE_TAG
          docker push $ECR_REGISTRY/${{ matrix.service }}:latest

  deploy:
    name: Deploy to EKS
    needs: build-and-push
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ env.AWS_REGION }}
      
      - name: Update kubeconfig
        run: |
          aws eks update-kubeconfig --name ${{ env.EKS_CLUSTER }} --region ${{ env.AWS_REGION }}
      
      - name: Deploy to Kubernetes
        run: |
          kubectl set image deployment/auth-service \
            auth-service=${{ steps.login-ecr.outputs.registry }}/auth-service:${{ github.sha }} \
            -n omx-production
          
          kubectl set image deployment/property-service \
            property-service=${{ steps.login-ecr.outputs.registry }}/property-service:${{ github.sha }} \
            -n omx-production
          
          # ... para cada servicio
      
      - name: Wait for rollout
        run: |
          kubectl rollout status deployment/auth-service -n omx-production --timeout=5m
          kubectl rollout status deployment/property-service -n omx-production --timeout=5m
      
      - name: Verify deployment
        run: |
          kubectl get pods -n omx-production
          kubectl get services -n omx-production

  notify:
    name: Notify Team
    needs: deploy
    runs-on: ubuntu-latest
    if: always()
    steps:
      - name: Send Slack notification
        uses: slackapi/slack-github-action@v1
        with:
          webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
          payload: |
            {
              "text": "Deployment to Production: ${{ job.status }}",
              "blocks": [
                {
                  "type": "section",
                  "text": {
                    "type": "mrkdwn",
                    "text": "*Deployment Status:* ${{ job.status }}\n*Commit:* ${{ github.sha }}\n*Branch:* ${{ github.ref }}"
                  }
                }
              ]
            }
```

---

### 5.2 Rollback Strategy

**Rollback Manual:**
```bash
# Ver historial de deployments
kubectl rollout history deployment/property-service -n omx-production

# Rollback a versión anterior
kubectl rollout undo deployment/property-service -n omx-production

# Rollback a versión específica
kubectl rollout undo deployment/property-service --to-revision=3 -n omx-production
```

**Rollback Automático (si health checks fallan):**
```yaml
# Configurar en Deployment
spec:
  progressDeadlineSeconds: 600  # 10 minutos
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0  # zero downtime
```

---

## 6. Migraciones de Base de Datos

### 6.1 Estrategia de Migraciones

**Principios:**
1. **Backward Compatible:** Nueva versión de código debe funcionar con schema antiguo
2. **Forward Compatible:** Schema antiguo debe soportar código nuevo
3. **Two-Phase Deployment:** Migrar schema ANTES de deployar código

**Proceso:**
```bash
# 1. Deploy de migración (solo schema changes)
kubectl apply -f k8s/migrations/001-add-media-column.yaml

# 2. Verificar que migración completó
kubectl logs migration-job-001 -n omx-production

# 3. Deploy de código que usa nueva columna
kubectl set image deployment/property-service ...
```

---

### 6.2 Ejemplo de Migration Job

```yaml
# k8s/migrations/001-add-media-column.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: migration-001-add-media
  namespace: omx-production
spec:
  template:
    spec:
      containers:
      - name: migration
        image: migrate/migrate
        command:
        - /bin/sh
        - -c
        - |
          psql $DATABASE_URL << 'EOF'
          ALTER TABLE properties ADD COLUMN IF NOT EXISTS media JSONB;
          CREATE INDEX IF NOT EXISTS idx_properties_media ON properties USING GIN (media);
          EOF
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: property-db-url
      restartPolicy: Never
  backoffLimit: 3
```

---

## 7. Monitoreo y Alertas

### 7.1 CloudWatch Dashboards

**Métricas Clave:**
```javascript
// Ejemplo: enviar métrica customizada
const AWS = require('aws-sdk');
const cloudwatch = new AWS.CloudWatch({ region: 'us-east-1' });

async function recordMetric(metricName, value, unit = 'Count') {
  await cloudwatch.putMetricData({
    Namespace: 'OMX/PropertyService',
    MetricData: [{
      MetricName: metricName,
      Value: value,
      Unit: unit,
      Timestamp: new Date()
    }]
  }).promise();
}

// Uso
await recordMetric('PropertiesCreated', 1);
await recordMetric('SearchLatency', 125, 'Milliseconds');
```

---

### 7.2 Logs Centralizados

**CloudWatch Logs:**
```bash
# Ver logs de un servicio
aws logs tail /aws/eks/omx-cluster/property-service --follow

# Buscar errores
aws logs filter-pattern /aws/eks/omx-cluster/property-service --filter-pattern "ERROR"

# Búsqueda por timestamp
aws logs filter-pattern /aws/eks/omx-cluster/property-service \
  --start-time 1698073200000 \
  --end-time 1698076800000
```

---

### 7.3 Alertas (CloudWatch Alarms)

**Terraform: Configuración de Alarmas:**
```hcl
# infrastructure/terraform/cloudwatch.tf
resource "aws_cloudwatch_metric_alarm" "high_cpu" {
  alarm_name          = "property-service-high-cpu"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = "300"
  statistic           = "Average"
  threshold           = "80"
  alarm_description   = "Property Service CPU > 80%"
  
  alarm_actions = [
    aws_sns_topic.alerts.arn
  ]
}

resource "aws_cloudwatch_metric_alarm" "high_error_rate" {
  alarm_name          = "property-service-high-errors"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "1"
  metric_name         = "5XXError"
  namespace           = "AWS/ApplicationELB"
  period              = "60"
  statistic           = "Sum"
  threshold           = "10"
  alarm_description   = "More than 10 5XX errors in 1 minute"
  
  alarm_actions = [
    aws_sns_topic.critical_alerts.arn
  ]
}

# SNS Topic para alertas
resource "aws_sns_topic" "alerts" {
  name = "omx-alerts-${var.environment}"
}

resource "aws_sns_topic_subscription" "slack" {
  topic_arn = aws_sns_topic.alerts.arn
  protocol  = "https"
  endpoint  = "https://hooks.slack.com/services/YOUR/WEBHOOK/URL"
}
```

---

## 8. Backups y Disaster Recovery

### 8.1 Estrategia de Backup

**RDS Backups:**
- **Automated Snapshots:** Diarios, retención 30 días
- **Manual Snapshots:** Antes de cambios mayores
- **Point-in-Time Recovery:** Habilitado (restaurar a cualquier segundo en últimos 30 días)

**S3 Versioning:**
- Habilitado en todos los buckets
- Lifecycle policy: mover a Glacier después de 90 días

**MongoDB (DocumentDB) Backups:**
- Snapshots diarios
- Retención: 30 días

---

### 8.2 Procedimiento de Restauración

**Restaurar Base de Datos:**
```bash
# 1. Crear snapshot manual de DB actual (por seguridad)
aws rds create-db-snapshot \
  --db-instance-identifier omx-postgres-production \
  --db-snapshot-identifier omx-pre-restore-$(date +%Y%m%d%H%M)

# 2. Restaurar desde snapshot
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier omx-postgres-production-restored \
  --db-snapshot-identifier omx-postgres-production-2025-10-20

# 3. Actualizar DNS/endpoints para apuntar a nueva instancia
# 4. Verificar integridad de datos
# 5. Eliminar instancia antigua
```

---

### 8.3 Disaster Recovery Plan

**RTO (Recovery Time Objective):** 1 hora  
**RPO (Recovery Point Objective):** 15 minutos

**Escenario 1: Región AWS completa cae**
1. Activar región secundaria (us-west-2)
2. Promover read replica de RDS a master
3. Actualizar Route 53 para dirigir tráfico a región secundaria
4. Verificar servicios en nueva región
5. Comunicar a usuarios via status page

**Escenario 2: Corrupción de Datos**
1. Identificar timestamp de última data buena
2. Restaurar desde snapshot a ese timestamp
3. Aplicar migraciones si es necesario
4. Validar integridad de datos
5. Poner servicios online

**Escenario 3: Brecha de Seguridad**
1. Aislar sistemas comprometidos
2. Revocar todas las credenciales
3. Restaurar desde backups limpios
4. Rotar todos los secrets
5. Notificar a usuarios afectados (si aplica)
6. Conducir post-mortem

---

## 9. Escalamiento

### 9.1 Horizontal Pod Autoscaler (HPA)

**Configuración por Servicio:**

| Servicio | Min Pods | Max Pods | Target CPU | Target Memory |
|----------|----------|----------|------------|---------------|
| API Gateway | 3 | 10 | 70% | 80% |
| Auth Service | 2 | 5 | 70% | 80% |
| Property Service | 3 | 10 | 70% | 80% |
| Dispatch-GPS | 5 | 20 | 60% | 75% |
| Notification | 2 | 10 | 70% | 80% |
| AI Service | 2 | 5 | 80% | 85% |

**Dispatch-GPS Service** tiene más pods porque maneja WebSockets en tiempo real.

---

### 9.2 Database Scaling

**Vertical Scaling (RDS):**
```bash
# Escalar de db.t3.medium a db.r5.large
aws rds modify-db-instance \
  --db-instance-identifier omx-postgres-production \
  --db-instance-class db.r5.large \
  --apply-immediately
```

**Read Replicas:**
```hcl
resource "aws_db_instance" "omx_postgres_replica" {
  replicate_source_db = aws_db_instance.omx_postgres.id
  instance_class      = "db.t3.medium"
  publicly_accessible = false
  skip_final_snapshot = true
  
  tags = {
    Name = "omx-postgres-replica-1"
  }
}
```

**Connection Pooling:**
```javascript
// PgBouncer para pooling de conexiones
const pool = new Pool({
  host: 'pgbouncer-service',
  port: 6432,
  max: 100,  // máximo conexiones en pool
  idleTimeoutMillis: 30000
});
```

---

### 9.3 Caching Strategy

**Niveles de Cache:**

1. **Client-Side (App):**
   - AsyncStorage para datos de usuario
   - Image cache (FastImage)

2. **CDN (CloudFront):**
   - Assets estáticos (fotos, videos)
   - TTL: 24 horas
   - Invalidación manual cuando se actualiza

3. **Application Cache (Redis):**
   - Propiedades populares (TTL: 5 minutos)
   - Búsquedas frecuentes (TTL: 3 minutos)
   - Perfiles de agentes (TTL: 30 minutos)

4. **Database Cache:**
   - RDS read replicas
   - Query cache habilitado

**Implementación:**
```javascript
async function getProperty(propertyId) {
  const cacheKey = `property:${propertyId}`;
  
  // 1. Intentar Redis
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }
  
  // 2. Query a base de datos
  const property = await db.query(
    'SELECT * FROM properties WHERE id = $1',
    [propertyId]
  );
  
  // 3. Guardar en Redis (5 minutos)
  await redis.setex(cacheKey, 300, JSON.stringify(property));
  
  return property;
}
```

---

## 10. Monitoreo de Performance

### 10.1 Application Performance Monitoring (APM)

**Herramienta:** New Relic o Datadog

**Métricas Monitoreadas:**
- Response time (p50, p95, p99)
- Throughput (requests/segundo)
- Error rate (%)
- Apdex score
- Database query time
- External API calls latency

**Configuración (New Relic):**
```javascript
// newrelic.js
'use strict'

exports.config = {
  app_name: ['OMX Property Service'],
  license_key: process.env.NEW_RELIC_LICENSE_KEY,
  logging: {
    level: 'info'
  },
  allow_all_headers: true,
  attributes: {
    exclude: [
      'request.headers.cookie',
      'request.headers.authorization'
    ]
  }
}

// En index.js
require('newrelic');
const express = require('express');
```

---

### 10.2 Synthetic Monitoring

**Uptime Checks (Route 53 Health Checks):**
```hcl
resource "aws_route53_health_check" "api_health" {
  fqdn              = "api.omx.com"
  port              = 443
  type              = "HTTPS"
  resource_path     = "/health"
  failure_threshold = 3
  request_interval  = 30

  tags = {
    Name = "omx-api-health-check"
  }
}

resource "aws_cloudwatch_metric_alarm" "api_down" {
  alarm_name          = "api-down"
  comparison_operator = "LessThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "HealthCheckStatus"
  namespace           = "AWS/Route53"
  period              = "60"
  statistic           = "Minimum"
  threshold           = "1"
  
  alarm_actions = [aws_sns_topic.critical_alerts.arn]
}
```

---

## 11. Troubleshooting

### 11.1 Problemas Comunes

**Problema:** Pods en estado CrashLoopBackOff

**Diagnóstico:**
```bash
# Ver logs del pod
kubectl logs property-service-7d6f8c9b-xyz -n omx-production

# Describir pod para ver eventos
kubectl describe pod property-service-7d6f8c9b-xyz -n omx-production

# Ver eventos recientes del deployment
kubectl get events --sort-by=.metadata.creationTimestamp -n omx-production
```

**Soluciones:**
- Verificar variables de entorno
- Verificar que secrets existen
- Verificar que DB está accesible
- Revisar health check configuration

---

**Problema:** Alta latencia en búsquedas geoespaciales

**Diagnóstico:**
```sql
-- Ver queries lentos
SELECT * FROM pg_stat_statements 
ORDER BY mean_exec_time DESC 
LIMIT 10;

-- Verificar índices
SELECT * FROM pg_indexes 
WHERE tablename = 'properties';
```

**Soluciones:**
- Verificar que índices GIST existen en columna `location`
- Considerar particionar tabla por región
- Aumentar `work_mem` en PostgreSQL
- Escalar RDS verticalmente

---

**Problema:** WebSocket disconnections frecuentes

**Diagnóstico:**
```bash
# Ver logs de Dispatch-GPS Service
kubectl logs dispatch-gps-service-xyz -n omx-production | grep "disconnect"
```

**Soluciones:**
- Aumentar timeout de ALB (default 60s → 300s)
- Configurar sticky sessions en ALB
- Implementar reconnection logic en cliente
- Escalar pods de Dispatch-GPS

---

### 11.2 Comandos Útiles

**Kubernetes:**
```bash
# Ver todos los pods
kubectl get pods -n omx-production

# Ver logs en tiempo real
kubectl logs -f property-service-xyz -n omx-production

# Ejecutar comando en pod
kubectl exec -it property-service-xyz -n omx-production -- /bin/sh

# Ver uso de recursos
kubectl top pods -n omx-production
kubectl top nodes

# Reiniciar deployment
kubectl rollout restart deployment/property-service -n omx-production

# Escalar manualmente
kubectl scale deployment/property-service --replicas=5 -n omx-production
```

**Docker Compose (Local):**
```bash
# Ver servicios corriendo
docker-compose ps

# Ver logs
docker-compose logs -f property-service

# Reiniciar servicio
docker-compose restart property-service

# Reconstruir servicio
docker-compose up -d --build property-service

# Limpiar todo
docker-compose down -v  # -v elimina volumes
```

---

## 12. Maintenance Windows

### 12.1 Calendario de Mantenimiento

**Mantenimiento Regular:**
- **Database Maintenance:** Domingos 2:00 AM - 4:00 AM EST
- **OS Patching:** Primer domingo del mes, 1:00 AM - 3:00 AM EST
- **Dependency Updates:** Segundo martes del mes

**Comunicación:**
- Notificar a usuarios 7 días antes via email
- Status page actualizado 24 horas antes
- In-app banner 24 horas antes

---

### 12.2 Proceso de Mantenimiento

**Checklist:**
```markdown
- [ ] Crear snapshot de base de datos
- [ ] Notificar a usuarios (7 días antes)
- [ ] Actualizar status page
- [ ] Ejecutar mantenimiento en staging primero
- [ ] Validar que staging funciona correctamente
- [ ] Ejecutar en producción durante ventana programada
- [ ] Monitorear métricas durante 2 horas post-mantenimiento
- [ ] Actualizar status page (completado)
- [ ] Post-mortem si hubo issues
```

---

## 13. Runbooks

### 13.1 Runbook: Database Restore

**Cuándo usar:** Corrupción de datos, eliminación accidental

**Pasos:**
1. Identificar snapshot a restaurar
2. Crear nueva instancia RDS desde snapshot
3. Actualizar security groups
4. Probar conexión desde staging
5. Actualizar config maps en Kubernetes
6. Reiniciar pods
7. Validar funcionalidad
8. Actualizar DNS

**Comandos:**
```bash
# Ver snapshots disponibles
aws rds describe-db-snapshots --db-instance-identifier omx-postgres-production

# Restaurar
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier omx-postgres-restored \
  --db-snapshot-identifier rds:omx-postgres-production-2025-10-23-02-00

# Actualizar configmap
kubectl edit configmap db-config -n omx-production

# Reiniciar deployments
kubectl rollout restart deployment -n omx-production
```

---

### 13.2 Runbook: Service Degradation

**Cuándo usar:** Servicio lento o con alta tasa de errores

**Pasos:**
1. Identificar servicio afectado (APM, logs)
2. Verificar métricas (CPU, memoria, latencia de DB)
3. Escalar horizontalmente si es necesario
4. Verificar queries lentos en DB
5. Revisar logs para errores
6. Si problema persiste, rollback a versión anterior
7. Comunicar en status page

**Comandos:**
```bash
# Ver métricas
kubectl top pods -n omx-production

# Escalar inmediatamente
kubectl scale deployment/property-service --replicas=10 -n omx-production

# Rollback
kubectl rollout undo deployment/property-service -n omx-production
```

---

## 14. Security Operations

### 14.1 Rotación de Credenciales

**Frecuencia:**
- Passwords de DB: 90 días
- JWT secrets: 90 días
- API keys: 180 días
- SSL certificates: Auto-renovación con Let's Encrypt

**Proceso:**
```bash
# 1. Generar nuevo secret
NEW_SECRET=$(openssl rand -base64 32)

# 2. Actualizar en Secrets Manager
aws secretsmanager update-secret \
  --secret-id omx/jwt-secret \
  --secret-string $NEW_SECRET

# 3. Reiniciar pods para recargar secret
kubectl rollout restart deployment -n omx-production

# 4. Monitorear por 24 horas
# 5. Eliminar secret antiguo
```

---

### 14.2 Vulnerability Management

**Proceso:**
```bash
# Scan de dependencias (semanal)
cd services/auth-service
npm audit

# Actualizar dependencias con vulnerabilidades
npm audit fix

# Si no se puede auto-fix
npm audit fix --force  # con precaución

# Snyk scan (más completo)
npx snyk test
npx snyk monitor
```

---

## 15. Cost Optimization

### 15.1 Estimación de Costos (AWS)

**Estimación Mensual (Staging):**
- EKS Cluster: $73
- EC2 Instances (3 x t3.medium): $100
- RDS (db.t3.medium): $60
- ElastiCache (cache.t3.micro): $13
- S3: $5
- Data Transfer: $20
- **Total: ~$270/mes**

**Estimación Mensual (Production):**
- EKS Cluster: $73
- EC2 Instances (5 x t3.large): $380
- RDS (db.r5.large, Multi-AZ): $350
- ElastiCache (cache.t3.small, 2 nodos): $50
- DocumentDB (3 nodos): $200
- S3: $50
- CloudFront: $30
- Data Transfer: $100
- **Total: ~$1,230/mes**

---

### 15.2 Estrategias de Ahorro

1. **Reserved Instances:**
   - Comprar RIs de 1 año para RDS y EC2 → 30% de ahorro
   
2. **Spot Instances:**
   - Usar spot instances para workloads no críticos (batch jobs, AI)
   
3. **Auto-Scaling:**
   - Reducir pods durante horas de baja demanda (12 AM - 6 AM)
   
4. **S3 Lifecycle:**
   - Mover fotos antiguas a S3 Glacier después de 180 días
   
5. **CloudWatch Logs:**
   - Retención de 30 días (no indefinida)

```hcl
# Ejemplo: S3 lifecycle policy
resource "aws_s3_bucket_lifecycle_configuration" "photos" {
  bucket = aws_s3_bucket.property_photos.id

  rule {
    id     = "archive-old-photos"
    status = "Enabled"

    transition {
      days          = 180
      storage_class = "GLACIER"
    }

    expiration {
      days = 365
    }
  }
}
```

---

## 16. Checklist de Go-Live

### Infraestructura
- [ ] VPC y subnets creados
- [ ] EKS cluster desplegado y funcional
- [ ] RDS PostgreSQL con Multi-AZ
- [ ] ElastiCache Redis con replicación
- [ ] S3 buckets creados con versioning
- [ ] Secrets Manager configurado
- [ ] CloudFront configurado
- [ ] Route 53 DNS configurado
- [ ] SSL certificates generados

### Aplicación
- [ ] Todos los microservicios desplegados
- [ ] Migraciones de DB ejecutadas
- [ ] Health checks pasando
- [ ] Datos seed cargados (licencias de correduría)
- [ ] Integraciones probadas (Stripe, SendGrid, Twilio)
- [ ] WebSockets funcionando
- [ ] Rate limiting configurado

### Seguridad
- [ ] WAF habilitado con reglas OWASP
- [ ] Secrets rotados
- [ ] IAM roles con least privilege
- [ ] Security groups configurados
- [ ] Vulnerability scan pasado
- [ ] Penetration test completado

### Monitoreo
- [ ] CloudWatch dashboards creados
- [ ] Alarmas configuradas
- [ ] Logs centralizados funcionando
- [ ] APM configurado (New Relic/Datadog)
- [ ] Status page configurado
- [ ] PagerDuty integrado

### Legal/Compliance
- [ ] Privacy Policy publicada
- [ ] Terms of Service aceptados
- [ ] Licencias de correduría activas en estados de lanzamiento
- [ ] Compliance GDPR/CCPA implementado
- [ ] Disclosure de RESPA en UI

### Team
- [ ] Equipo de soporte capacitado
- [ ] Runbooks documentados
- [ ] Incident response plan practicado
- [ ] On-call rotation configurada

---

**Documento aprobado por:**
- [ ] DevOps Lead
- [ ] CTO
- [ ] Site Reliability Engineer
- [ ] Security Officer

**Fecha de última actualización:** 23 de Octubre de 2025

