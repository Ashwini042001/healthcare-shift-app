# 🚀 Quick Start Guide

The package dependencies have been successfully installed! Here's how to get the application running:

## ✅ Status: Dependencies Installed

- ✅ Backend dependencies installed (559 packages)
- ✅ Frontend dependencies installed (1011 packages)
- ✅ Environment files created with placeholders

## 📋 Next Steps

### 1. Database Setup (Required)

**Install PostgreSQL** if you haven't already:
- Windows: Download from https://www.postgresql.org/download/windows/
- Or use Docker: `docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres`

**Create database:**
```sql
-- Connect to PostgreSQL as superuser
psql -U postgres

-- Create database and user
CREATE DATABASE healthcare_shifts;
CREATE USER healthcare_user WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE healthcare_shifts TO healthcare_user;
\q
```

**Update backend/.env file:**
```env
DATABASE_URL="postgresql://healthcare_user:your_password@localhost:5432/healthcare_shifts"
```

### 2. Auth0 Setup (Required)

1. Go to https://auth0.com (free account works)
2. Create new application:
   - Type: "Single Page Web Applications"
   - Name: "Healthcare Shift Management"
3. Configure settings:
   - Allowed Callback URLs: `http://localhost:3000/api/auth/callback`
   - Allowed Logout URLs: `http://localhost:3000`
   - Allowed Web Origins: `http://localhost:3000`

4. Create API:
   - Name: "Healthcare Shifts API"  
   - Identifier: `https://healthcare-shifts-api`

5. Update environment files with your Auth0 values:
   - **backend/.env**: Update `AUTH0_DOMAIN` and `AUTH0_AUDIENCE`
   - **frontend/.env.local**: Update all `AUTH0_*` values

### 3. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend  
npm run dev
```

**Access the application:**
- Frontend: http://localhost:3000
- GraphQL API: http://localhost:4000/graphql

## 🎯 Test the Setup

1. Visit http://localhost:3000
2. Click "Get Started" 
3. Login with Auth0
4. You should see the dashboard!

## 🆘 Quick Troubleshooting

**Database connection error:**
- Make sure PostgreSQL is running
- Check DATABASE_URL in backend/.env
- Run: `npx prisma migrate dev` in backend folder

**Auth0 login issues:**
- Verify all Auth0 environment variables
- Check callback URLs match exactly
- Ensure Auth0 application is enabled

**Port already in use:**
- Backend: Change `PORT=4001` in backend/.env
- Frontend: Run with `npm run dev -- -p 3001`

## 📖 Full Documentation

- **DEVELOPMENT.md** - Complete development setup
- **DEPLOYMENT.md** - Production deployment guide  
- **README.md** - Full project documentation

## 🎉 Features Ready to Test

Once running, you can test:
- ✅ User authentication (Auth0)
- ✅ Location-based clock in/out
- ✅ Manager dashboard
- ✅ PWA installation
- ✅ Offline functionality
- ✅ Responsive mobile design

## 💡 Pro Tips

1. Use **Prisma Studio** to view database: `npx prisma studio` (in backend folder)
2. Use **GraphQL Playground**: http://localhost:4000/graphql
3. Install **React DevTools** and **Apollo DevTools** browser extensions
4. The app works offline after first load!

---

**Need help?** Check DEVELOPMENT.md or contact: career@lief.care
