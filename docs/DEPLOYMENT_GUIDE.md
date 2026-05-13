# Gaming Platform - Setup & Deployment Guide

## Prerequisites

- Node.js 18+
- MySQL 8.0+
- Docker & Docker Compose (optional)
- Redis (for caching)

---

## Local Development Setup

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
# Update DB_HOST, DB_USER, DB_PASSWORD, etc.
nano .env

# Run database migrations
npm run migrate

# Start development server
npm run dev
```

Server will run on `http://localhost:5000`

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
echo "VITE_API_URL=http://localhost:5000/api" > .env

# Start development server
npm run dev
```

Server will run on `http://localhost:5173`

---

## Docker Deployment

### Using Docker Compose

```bash
# Build and start all services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

Services will be available at:
- Frontend: `http://localhost:80`
- Backend: `http://localhost:5000`
- MySQL: `localhost:3306`
- Redis: `localhost:6379`

---

## Production Deployment

### AWS EC2 Deployment

1. **SSH into EC2 Instance**
```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

2. **Install Dependencies**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs mysql-client redis-server nginx
```

3. **Clone Repository**
```bash
git clone <repository-url>
cd NewProject
```

4. **Configure Environment**
```bash
# Backend
cd backend
cp .env.example .env
nano .env  # Edit production variables

# Frontend
cd ../frontend
cp .env.example .env
nano .env  # Edit production variables
```

5. **Install Dependencies & Build**
```bash
# Backend
cd backend
npm install
npm run build  # If applicable

# Frontend
cd ../frontend
npm install
npm run build
```

6. **Configure NGINX**
```bash
# Copy nginx config
sudo cp nginx/nginx.conf /etc/nginx/nginx.conf

# Test and restart
sudo nginx -t
sudo systemctl restart nginx
```

7. **Setup PM2 for Process Management**
```bash
npm install -g pm2

# Start backend with PM2
cd backend
pm2 start npm --name "gaming-backend" -- start

# Save PM2 config
pm2 save
pm2 startup
```

---

## Database Setup

### MySQL Setup

```sql
-- Login to MySQL
mysql -u root -p

-- Create database
CREATE DATABASE gaming_platform;
USE gaming_platform;

-- Import schema
SOURCE database/schema.sql;

-- Create admin user
INSERT INTO users (username, email, password, status) 
VALUES ('admin', 'admin@platform.com', 'hashed_password', 'active');

INSERT INTO admins (user_id, role) VALUES (1, 'super_admin');
```

---

## Security Configuration

### 1. SSL/HTTPS Setup

```bash
# Using Let's Encrypt with Certbot
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d yourdomain.com
```

Update nginx configuration with SSL certificates.

### 2. Environment Variables

Set these in production:
```
NODE_ENV=production
JWT_SECRET=your_very_secret_key_here
JWT_REFRESH_SECRET=your_very_secret_refresh_key
DB_PASSWORD=strong_database_password
SMTP_PASSWORD=your_app_password
```

### 3. Firewall Rules

```bash
sudo ufw enable
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw allow 3306/tcp # MySQL (internal only)
```

---

## Monitoring & Logging

### PM2 Monitoring

```bash
# View logs
pm2 logs gaming-backend

# Monit dashboard
pm2 monit

# Save logs
pm2 save
```

### NGINX Logs

```bash
# Access logs
tail -f /var/log/nginx/access.log

# Error logs
tail -f /var/log/nginx/error.log
```

---

## Backup & Recovery

### Database Backup

```bash
# Backup
mysqldump -u root -p gaming_platform > backup_$(date +%Y%m%d).sql

# Restore
mysql -u root -p gaming_platform < backup_20240115.sql
```

### Automated Backup (Cron)

```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * mysqldump -u root -p$MYSQL_PASSWORD gaming_platform > /backups/gaming_$(date +\%Y\%m\%d).sql
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port
lsof -i :5000
kill -9 <PID>
```

### Database Connection Error

```bash
# Test MySQL connection
mysql -h localhost -u root -p

# Check MySQL service
sudo systemctl status mysql
sudo systemctl restart mysql
```

### NGINX Configuration Error

```bash
# Test config
sudo nginx -t

# View error logs
sudo tail -f /var/log/nginx/error.log
```

---

## Performance Optimization

1. **Database Indexing** - Already configured in schema.sql
2. **Redis Caching** - Configured in backend
3. **CDN** - Configure with Cloudinary
4. **Compression** - Enabled in NGINX
5. **Load Balancing** - Use NGINX upstream

---

## Health Checks

### API Health Endpoint
```bash
curl http://localhost:5000/api/health
```

### Database Health
```bash
mysql -u root -p -e "SELECT 1;"
```

### Redis Health
```bash
redis-cli ping
```

---

## Scaling

### Horizontal Scaling

1. Add multiple backend instances behind NGINX load balancer
2. Configure sticky sessions for Socket.io
3. Use Redis for session sharing

### Vertical Scaling

1. Increase server resources (CPU, RAM)
2. Optimize database queries
3. Implement caching strategies
