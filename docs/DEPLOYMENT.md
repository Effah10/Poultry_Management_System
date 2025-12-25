# Deployment Guide

Guide for deploying the Poultry Management System to production.

## Prerequisites

- Node.js 18+ installed on server
- MongoDB database (Atlas or self-hosted)
- Domain name (optional, for custom domain)
- SSL certificate (for HTTPS)

## Environment Setup

### 1. Environment Variables

Create `.env.production` file:

```env
MONGODB_URI=your_production_mongodb_connection_string
MONGODB_DB=PoultryManagementSystem
JWT_SECRET=your_secure_random_jwt_secret_key
NODE_ENV=production
NEXT_PUBLIC_BASE_URL=https://your-domain.com
```

**Security Notes:**
- Use a strong, random JWT_SECRET (at least 32 characters)
- Never commit `.env.production` to version control
- Use environment variable management in your hosting platform

### 2. Build the Application

```bash
cd frontend
npm install
npm run build
```

This creates an optimized production build in `.next/` directory.

## Deployment Options

### Option 1: Vercel (Recommended for Next.js)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   cd frontend
   vercel
   ```

3. **Set Environment Variables**
   - Go to Vercel Dashboard
   - Project Settings → Environment Variables
   - Add all required variables

4. **Configure Domain** (optional)
   - Project Settings → Domains
   - Add your custom domain

### Option 2: Self-Hosted (Node.js Server)

1. **Build the application**
   ```bash
   cd frontend
   npm run build
   ```

2. **Start production server**
   ```bash
   npm start
   ```

3. **Use PM2 for process management**
   ```bash
   npm install -g pm2
   pm2 start npm --name "poultry-system" -- start
   pm2 save
   pm2 startup
   ```

4. **Configure Nginx** (reverse proxy)
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

5. **Set up SSL with Let's Encrypt**
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

### Option 3: Docker

1. **Create Dockerfile**
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   COPY . .
   RUN npm run build
   EXPOSE 3000
   CMD ["npm", "start"]
   ```

2. **Build and run**
   ```bash
   docker build -t poultry-system .
   docker run -p 3000:3000 --env-file .env.production poultry-system
   ```

## Database Setup

### MongoDB Atlas

1. Create a MongoDB Atlas cluster
2. Whitelist your server IP address
3. Create a database user
4. Get connection string
5. Update `MONGODB_URI` in environment variables

### Local MongoDB

1. Install MongoDB on server
2. Configure authentication
3. Update connection string
4. Ensure MongoDB is accessible from application

## Post-Deployment

### 1. Seed Database

```bash
# SSH into server
cd /path/to/app/frontend
node scripts/reset-and-seed-db.js
```

### 2. Create Admin User

```bash
node scripts/create-admin-user.js
```

### 3. Verify Deployment

- Test login: `https://your-domain.com/login`
- Test API: `https://your-domain.com/api/test-db`
- Check all major features

## Security Checklist

- [ ] Use HTTPS (SSL certificate)
- [ ] Strong JWT_SECRET
- [ ] Secure MongoDB connection (authentication enabled)
- [ ] Environment variables not exposed
- [ ] Rate limiting implemented (consider)
- [ ] CORS configured properly
- [ ] Input validation on all endpoints
- [ ] Error messages don't expose sensitive info
- [ ] Regular security updates
- [ ] Database backups configured

## Monitoring

### Application Monitoring

- Set up error tracking (Sentry, LogRocket)
- Monitor API response times
- Track database query performance
- Set up uptime monitoring

### Database Monitoring

- Monitor connection pool usage
- Track slow queries
- Monitor database size
- Set up alerts for errors

## Backup Strategy

### Database Backups

1. **Automated Backups** (MongoDB Atlas)
   - Enable automated backups in Atlas
   - Configure backup retention policy

2. **Manual Backups**
   ```bash
   mongodump --uri="connection_string" --out=./backup
   ```

3. **Restore from Backup**
   ```bash
   mongorestore --uri="connection_string" ./backup
   ```

### Application Backups

- Version control (Git)
- Environment variable backups (secure storage)
- Configuration files

## Scaling

### Horizontal Scaling

- Use load balancer
- Multiple application instances
- Session management (consider Redis)
- Database connection pooling

### Vertical Scaling

- Increase server resources
- Optimize database queries
- Use CDN for static assets
- Implement caching

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Check MongoDB URI
   - Verify network connectivity
   - Check firewall rules
   - Verify database credentials

2. **Build Errors**
   - Check Node.js version
   - Clear `.next` directory
   - Reinstall dependencies

3. **Performance Issues**
   - Check database indexes
   - Monitor query performance
   - Review connection pool settings
   - Check server resources

## Maintenance

### Regular Tasks

- Update dependencies monthly
- Review and rotate secrets quarterly
- Database optimization
- Security patches
- Backup verification

### Updates

1. Pull latest code
2. Install dependencies: `npm install`
3. Build: `npm run build`
4. Restart application
5. Verify deployment

## Support

For deployment issues:
1. Check application logs
2. Check database logs
3. Review error tracking
4. Consult documentation
5. Contact support team

