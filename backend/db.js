const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

const initDB = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      phone VARCHAR(20) NOT NULL,
      dob DATE,
      aadhaar_number VARCHAR(12),
      address TEXT,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(10) DEFAULT 'CITIZEN',
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS service_requests (
      id SERIAL PRIMARY KEY,
      tracking_id VARCHAR(20) UNIQUE NOT NULL,
      user_id INTEGER REFERENCES users(id),
      service_type VARCHAR(50) NOT NULL,
      sub_type VARCHAR(50),
      applicant_name VARCHAR(100) NOT NULL,
      applicant_dob DATE,
      applicant_gender VARCHAR(10),
      applicant_phone VARCHAR(20),
      applicant_email VARCHAR(100),
      applicant_address TEXT,
      father_name VARCHAR(100),
      mother_name VARCHAR(100),
      aadhaar_number VARCHAR(12),
      existing_doc_number VARCHAR(50),
      purpose TEXT,
      status VARCHAR(20) DEFAULT 'PENDING',
      admin_remarks TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP,
      appointment_date DATE
    );
  `);
  console.log('Database tables ready');
};

module.exports = { pool, initDB };
