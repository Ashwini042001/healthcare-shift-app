-- Fix healthcare_user permissions
ALTER USER healthcare_user WITH PASSWORD 'healthcare123';
ALTER USER healthcare_user CREATEDB;

-- Connect to healthcare_shifts database
\c healthcare_shifts;

-- Grant all necessary permissions
GRANT ALL ON SCHEMA public TO healthcare_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO healthcare_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO healthcare_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO healthcare_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO healthcare_user;

-- Test the connection
SELECT 'User permissions updated successfully!' as status;
