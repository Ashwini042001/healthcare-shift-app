# Deployment Guide

This guide will help you deploy the Healthcare Shift Management application to production.

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database
- Auth0 account configured
- Vercel account (for frontend)
- Railway/Heroku account (for backend)

## Backend Deployment (Railway/Heroku)

### 1. Database Setup

1. Create a PostgreSQL database instance
2. Note the connection string (DATABASE_URL)

### 2. Auth0 Configuration

1. Create Auth0 application
2. Configure callback URLs:
   - Allowed Callback URLs: `https://your-frontend-domain.vercel.app/api/auth/callback`
   - Allowed Logout URLs: `https://your-frontend-domain.vercel.app`
   - Allowed Web Origins: `https://your-frontend-domain.vercel.app`

### 3. Deploy Backend

#### Using Railway:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Initialize project
cd backend
railway init

# Add environment variables
railway variables set DATABASE_URL="your-postgresql-connection-string"
railway variables set AUTH0_DOMAIN="your-auth0-domain"
railway variables set AUTH0_AUDIENCE="your-auth0-audience"
railway variables set JWT_SECRET="your-jwt-secret"
railway variables set PORT=4000
railway variables set NODE_ENV=production

# Deploy
railway up
```

#### Using Heroku:

```bash
# Install Heroku CLI
# Create Heroku app
heroku create healthcare-shifts-api

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:mini

# Set environment variables
heroku config:set AUTH0_DOMAIN="your-auth0-domain"
heroku config:set AUTH0_AUDIENCE="your-auth0-audience"
heroku config:set JWT_SECRET="your-jwt-secret"
heroku config:set NODE_ENV=production

# Deploy
cd backend
git init
git add .
git commit -m "Initial commit"
heroku git:remote -a healthcare-shifts-api
git push heroku main
```

### 4. Run Database Migrations

```bash
# Connect to your deployed backend
# Run migrations
npx prisma migrate deploy
npx prisma generate
npm run db:seed
```

## Frontend Deployment (Vercel)

### 1. Environment Variables

Create the following environment variables in Vercel:

```env
NEXT_PUBLIC_AUTH0_DOMAIN=your-auth0-domain
NEXT_PUBLIC_AUTH0_CLIENT_ID=your-auth0-client-id
AUTH0_SECRET=your-auth0-secret
NEXT_PUBLIC_AUTH0_AUDIENCE=your-auth0-audience
NEXT_PUBLIC_GRAPHQL_URL=https://your-backend-url/graphql
NEXT_PUBLIC_APP_URL=https://your-frontend-domain.vercel.app
```

### 2. Deploy to Vercel

#### Method 1: Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
cd frontend
vercel

# Follow the prompts to configure your project
```

#### Method 2: Git Integration

1. Push your code to GitHub/GitLab/Bitbucket
2. Connect your repository to Vercel
3. Configure environment variables
4. Deploy automatically on push

### 3. Configure Custom Domain (Optional)

1. Add your custom domain in Vercel dashboard
2. Update Auth0 URLs to use your custom domain
3. Update CORS settings in backend

## Post-Deployment Setup

### 1. Test the Application

1. Visit your frontend URL
2. Test authentication flow
3. Verify database connections
4. Test location features
5. Verify PWA installation

### 2. Monitor and Analytics

1. Set up error monitoring (Sentry)
2. Configure analytics (Google Analytics)
3. Set up uptime monitoring
4. Configure log aggregation

### 3. Security Checklist

- [ ] HTTPS enabled on all domains
- [ ] Environment variables secured
- [ ] Database access restricted
- [ ] Auth0 properly configured
- [ ] CORS settings restrictive
- [ ] Rate limiting implemented
- [ ] Input validation in place

## Environment-Specific Configuration

### Development
```env
NODE_ENV=development
DATABASE_URL=postgresql://localhost:5432/healthcare_shifts_dev
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:4000/graphql
```

### Staging
```env
NODE_ENV=staging
DATABASE_URL=postgresql://staging-db-url
NEXT_PUBLIC_GRAPHQL_URL=https://staging-api.healthcare-shifts.com/graphql
```

### Production
```env
NODE_ENV=production
DATABASE_URL=postgresql://production-db-url
NEXT_PUBLIC_GRAPHQL_URL=https://api.healthcare-shifts.com/graphql
```

## Troubleshooting

### Common Issues

1. **Authentication not working**
   - Check Auth0 configuration
   - Verify callback URLs
   - Ensure environment variables are set

2. **Database connection errors**
   - Verify DATABASE_URL format
   - Check database accessibility
   - Run migrations

3. **GraphQL errors**
   - Check API endpoint URL
   - Verify CORS settings
   - Check authentication headers

4. **PWA not installing**
   - Verify manifest.json is accessible
   - Check service worker registration
   - Ensure HTTPS is enabled

### Performance Optimization

1. **Frontend**
   - Enable Next.js optimizations
   - Implement proper caching
   - Optimize images
   - Code splitting

2. **Backend**
   - Database query optimization
   - Implement caching (Redis)
   - Connection pooling
   - GraphQL query complexity limits

### Monitoring Commands

```bash
# Check backend health
curl https://your-api-domain/health

# Check database connection
curl https://your-api-domain/db-test

# Monitor logs (Railway)
railway logs

# Monitor logs (Heroku)
heroku logs --tail -a your-app-name
```

## Maintenance

### Regular Tasks

1. Update dependencies monthly
2. Review security updates
3. Monitor error rates
4. Database maintenance
5. SSL certificate renewal (if self-managed)

### Backup Strategy

1. Database backups (automated)
2. Code repository backups
3. Environment variable backups
4. Deployment configuration backups

## Support

For deployment issues or questions, contact: career@lief.care
