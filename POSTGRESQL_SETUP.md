# 🐘 PostgreSQL Installation Guide for Windows

## 📥 Step 1: Download PostgreSQL

1. Go to https://www.postgresql.org/download/windows/
2. Click "Download the installer" 
3. Choose PostgreSQL 15.x or 16.x (latest stable)
4. Download the Windows x86-64 installer (~300MB)

## 🔧 Step 2: Install PostgreSQL

1. **Run installer as Administrator**
2. **Installation wizard steps:**
   - Installation Directory: `C:\Program Files\PostgreSQL\16` (default)
   - Select Components: Install all (PostgreSQL Server, pgAdmin, Command Line Tools)
   - Data Directory: `C:\Program Files\PostgreSQL\16\data` (default)
   - **Password**: Enter a strong password for 'postgres' user (REMEMBER THIS!)
   - Port: `5432` (default)
   - Locale: Default
3. **Complete installation** (takes 2-3 minutes)

## ✅ Step 3: Verify Installation

Open Command Prompt or PowerShell and run:

```cmd
# Check if psql is available
psql --version

# If not found, add to PATH:
# Add this to your PATH environment variable:
# C:\Program Files\PostgreSQL\16\bin
```

## 🗄️ Step 4: Create Healthcare Database

### Method 1: Using psql Command Line

```cmd
# Connect to PostgreSQL (enter password when prompted)
psql -U postgres -h localhost

# Inside psql, run these commands:
CREATE DATABASE healthcare_shifts;
CREATE USER healthcare_user WITH ENCRYPTED PASSWORD 'healthcare123';
GRANT ALL PRIVILEGES ON DATABASE healthcare_shifts TO healthcare_user;

# List databases to confirm
\l

# Exit psql
\q
```

### Method 2: Using pgAdmin (GUI)

1. Open pgAdmin 4 (installed with PostgreSQL)
2. Connect to local server (enter postgres password)
3. Right-click "Databases" → "Create" → "Database"
4. Name: `healthcare_shifts`
5. Owner: `postgres`
6. Save

Create user:
1. Right-click "Login/Group Roles" → "Create" → "Login/Group Role"
2. General tab: Name = `healthcare_user`
3. Definition tab: Password = `healthcare123`
4. Privileges tab: Check "Can login?"
5. Save

Grant permissions:
1. Right-click `healthcare_shifts` database → "Properties"
2. Security tab → Add → Select `healthcare_user`
3. Privileges: Grant ALL
4. Save

## 🔧 Step 5: Update Environment Files

Once database is created, update your files:

**backend/.env:**
```env
DATABASE_URL="postgresql://healthcare_user:healthcare123@localhost:5432/healthcare_shifts"
```

## 🧪 Step 6: Test Connection

```cmd
# Test connection
psql -U healthcare_user -d healthcare_shifts -h localhost

# Should connect successfully
# Exit with \q
```

## 🆘 Troubleshooting

### Common Issues:

**"psql not recognized":**
- Add `C:\Program Files\PostgreSQL\16\bin` to your PATH
- Restart Command Prompt/PowerShell

**Connection refused:**
- Start PostgreSQL service:
  ```cmd
  net start postgresql-x64-16
  ```

**Authentication failed:**
- Double-check username/password
- Ensure user has correct permissions

**Port already in use:**
- Check if another database is using port 5432
- Change port in PostgreSQL config if needed

### Service Management:

```cmd
# Start PostgreSQL service
net start postgresql-x64-16

# Stop PostgreSQL service
net stop postgresql-x64-16

# Check if service is running
sc query postgresql-x64-16
```

## ✅ Quick Test Commands

After setup, test these:

```cmd
# Connect as postgres user
psql -U postgres

# Connect as healthcare_user
psql -U healthcare_user -d healthcare_shifts

# List all databases
psql -U postgres -l

# Check if service is running
pg_ctl status -D "C:\Program Files\PostgreSQL\16\data"
```

## 📋 Summary

Once completed, you should have:
- ✅ PostgreSQL 16.x installed
- ✅ Database: `healthcare_shifts` 
- ✅ User: `healthcare_user` with password `healthcare123`
- ✅ Connection string: `postgresql://healthcare_user:healthcare123@localhost:5432/healthcare_shifts`

## 🚀 Next Steps

After PostgreSQL setup:
1. Update `backend/.env` with correct DATABASE_URL
2. Run `cd backend && npx prisma migrate dev --name init`
3. Run `npm run db:seed` to add sample data
4. Start the application!

---

**Need help?** Run `psql --help` for PostgreSQL commands or check the logs at:
`C:\Program Files\PostgreSQL\16\data\log\`
