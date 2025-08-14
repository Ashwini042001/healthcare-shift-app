-- Healthcare Shift Database Setup Script
-- Run this script as postgres user

-- Create the healthcare shifts database
CREATE DATABASE healthcare_shifts;

-- Create a dedicated user for the application
CREATE USER healthcare_user WITH ENCRYPTED PASSWORD 'healthcare123';

-- Grant all privileges on the database to the user
GRANT ALL PRIVILEGES ON DATABASE healthcare_shifts TO healthcare_user;

-- Connect to the new database and grant schema permissions
\c healthcare_shifts;

-- Grant permissions on public schema (needed for PostgreSQL 15+)
GRANT ALL ON SCHEMA public TO healthcare_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO healthcare_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO healthcare_user;

-- Allow user to create tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO healthcare_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO healthcare_user;

-- Display confirmation
SELECT 'Database setup completed successfully!' as status;
