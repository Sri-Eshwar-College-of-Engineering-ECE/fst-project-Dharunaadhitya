-- Run this in psql or pgAdmin before starting the backend

CREATE DATABASE citizen_portal;

-- Tables are auto-created by Hibernate (ddl-auto=update)
-- To manually create an ADMIN user, run after first startup:

-- UPDATE users SET role = 'ADMIN' WHERE email = 'admin@portal.com';
