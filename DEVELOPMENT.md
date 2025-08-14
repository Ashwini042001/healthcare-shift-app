# Development Setup Guide

This guide will help you set up the Healthcare Shift Management application for local development.

## Prerequisites

- Node.js 18+ (recommend using nvm)
- PostgreSQL 12+
- Git
- Auth0 account (free tier is sufficient)
- Code editor (VS Code recommended)

## 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd healthcare-shift-app

# Install dependencies for both frontend and backend
cd backend && npm install
cd ../frontend && npm install
```

## 2. Database Setup

### Install PostgreSQL

**Windows:**
- Download from https://www.postgresql.org/download/windows/
- Follow installation wizard

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database and user
CREATE DATABASE healthcare_shifts;
CREATE USER healthcare_user WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE healthcare_shifts TO healthcare_user;
\q
```

## 3. Auth0 Setup

### Create Auth0 Application

1. Go to https://auth0.com and create account
2. Create new application:
   - Name: "Healthcare Shift Management"
   - Type: "Single Page Web Applications"
3. Configure application settings:
   - Allowed Callback URLs: `http://localhost:3000/api/auth/callback`
   - Allowed Logout URLs: `http://localhost:3000`
   - Allowed Web Origins: `http://localhost:3000`
   - Allowed Origins (CORS): `http://localhost:3000`

### Create Auth0 API

1. Go to APIs section in Auth0 Dashboard
2. Create API:
   - Name: "Healthcare Shifts API"
   - Identifier: `https://healthcare-shifts-api`
   - Signing Algorithm: RS256

## 4. Environment Configuration

### Backend Environment

Create `backend/.env`:

```env
# Database
DATABASE_URL="postgresql://healthcare_user:your_password@localhost:5432/healthcare_shifts"

# Auth0
AUTH0_DOMAIN=your-auth0-domain.auth0.com
AUTH0_AUDIENCE=https://healthcare-shifts-api
JWT_SECRET=your-jwt-secret-key

# Server
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend Environment

Create `frontend/.env.local`:

```env
# Auth0
NEXT_PUBLIC_AUTH0_DOMAIN=your-auth0-domain.auth0.com
NEXT_PUBLIC_AUTH0_CLIENT_ID=your-auth0-client-id
AUTH0_SECRET=your-auth0-secret
NEXT_PUBLIC_AUTH0_AUDIENCE=https://healthcare-shifts-api

# API
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:4000/graphql

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
```

## 5. Database Migration and Seeding

```bash
cd backend

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed the database with sample data
npm run db:seed

# Optional: Open Prisma Studio to view data
npx prisma studio
```

## 6. Start Development Servers

### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

## 7. Test the Application

1. Visit http://localhost:3000
2. Click "Get Started" to test authentication
3. Login with your Auth0 account
4. You should be redirected to the dashboard

## Development Workflow

### Code Structure

```
healthcare-shift-app/
├── backend/                 # GraphQL API server
│   ├── src/
│   │   ├── graphql/        # GraphQL schema and resolvers
│   │   ├── middleware/     # Authentication middleware
│   │   └── types/          # TypeScript type definitions
│   ├── prisma/             # Database schema and migrations
│   └── package.json
├── frontend/               # Next.js frontend
│   ├── app/                # Next.js App Router
│   ├── components/         # React components
│   ├── contexts/           # React Context providers
│   ├── lib/                # Utility functions
│   └── public/             # Static assets
└── README.md
```

### Making Changes

1. **Database Schema Changes:**
   ```bash
   cd backend
   # Edit prisma/schema.prisma
   npx prisma migrate dev --name describe_your_change
   npx prisma generate
   ```

2. **GraphQL Schema Changes:**
   - Edit `backend/src/graphql/typeDefs.ts`
   - Update resolvers in `backend/src/graphql/resolvers/`
   - Test with GraphQL playground at http://localhost:4000/graphql

3. **Frontend Changes:**
   - Components go in `frontend/components/`
   - Pages go in `frontend/app/`
   - Global state in `frontend/contexts/`

### Testing

#### Backend Testing
```bash
cd backend
npm run test
```

#### Frontend Testing
```bash
cd frontend
npm run test
```

#### E2E Testing
```bash
# Install Playwright (optional)
cd frontend
npx playwright install
npm run test:e2e
```

### Code Quality

#### Linting and Formatting
```bash
# Backend
cd backend
npm run lint

# Frontend
cd frontend
npm run lint
npm run type-check
```

#### Pre-commit Hooks
The project uses Husky for pre-commit hooks:
- ESLint checking
- TypeScript type checking
- Prettier formatting

## Common Development Tasks

### Add New GraphQL Query/Mutation

1. Update schema in `backend/src/graphql/typeDefs.ts`
2. Add resolver in appropriate file in `backend/src/graphql/resolvers/`
3. Test in GraphQL playground
4. Use in frontend with Apollo Client

### Add New React Component

1. Create component in `frontend/components/`
2. Export from component directory index
3. Use TypeScript for props interface
4. Follow Ant Design patterns

### Database Operations

```bash
cd backend

# Reset database (CAUTION: loses all data)
npx prisma migrate reset

# Generate new migration
npx prisma migrate dev

# View database
npx prisma studio

# Seed database
npm run db:seed
```

## Debugging

### Backend Debugging

1. **GraphQL Playground**: http://localhost:4000/graphql
2. **Database inspection**: `npx prisma studio`
3. **Logs**: Check terminal running backend server
4. **Debug mode**: Add `DEBUG=*` environment variable

### Frontend Debugging

1. **Browser DevTools**: F12
2. **React DevTools**: Browser extension
3. **Apollo DevTools**: Browser extension for GraphQL
4. **Next.js Debug**: Add `DEBUG=*` environment variable

### Common Issues

1. **Port already in use**: Change PORT in .env or kill process
2. **Database connection error**: Check PostgreSQL is running and credentials
3. **Auth0 errors**: Verify domain, client ID, and callback URLs
4. **CORS errors**: Check CORS settings in backend

## VS Code Setup

Recommended extensions:
- GraphQL
- Prisma
- TypeScript
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- Auto Rename Tag

Recommended settings (.vscode/settings.json):
```json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.preferences.importModuleSpecifier": "relative"
}
```

## Contributing

1. Create feature branch from main
2. Make your changes
3. Add tests if applicable
4. Ensure all tests pass
5. Submit pull request

## Getting Help

- Check existing issues on GitHub
- Review documentation
- Contact: career@lief.care
