const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');

router.post('/register', async (req, res) => {
  const { fullName, email, phone, password, dob, aadhaarNumber, address } = req.body;
  if (!fullName || !email || !phone || !password)
    return res.status(400).json({ error: 'All fields are required' });
  try {
    const exists = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
    if (exists.rows.length) return res.status(400).json({ error: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (full_name, email, phone, password, dob, aadhaar_number, address)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id, full_name, email, role`,
      [fullName, email, phone, hashed, dob || null, aadhaarNumber || null, address || null]
    );
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, email: user.email, fullName: user.full_name, role: user.role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: 'Invalid email or password' });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, email: user.email, fullName: user.full_name, role: user.role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/profile', require('../middleware').auth, async (req, res) => {
  const result = await pool.query('SELECT id, full_name, email, phone, dob, aadhaar_number, address, role, created_at FROM users WHERE id=$1', [req.user.id]);
  res.json(result.rows[0]);
});

module.exports = router;
