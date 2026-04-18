const router = require('express').Router();
const { pool } = require('../db');
const { auth, adminOnly } = require('../middleware');

const generateTrackingId = (serviceType) => {
  const prefix = {
    AADHAAR: 'ADH', PAN: 'PAN', PASSPORT: 'PSP',
    DRIVING_LICENSE: 'DL', BIRTH_CERTIFICATE: 'BC',
    DEATH_CERTIFICATE: 'DC', INCOME_CERTIFICATE: 'IC',
    CASTE_CERTIFICATE: 'CC', RESIDENCE_CERTIFICATE: 'RC',
    MARRIAGE_CERTIFICATE: 'MC'
  }[serviceType] || 'SRV';
  return `${prefix}${Date.now().toString().slice(-8)}`;
};

// Submit new request
router.post('/', auth, async (req, res) => {
  const {
    serviceType, subType, applicantName, applicantDob, applicantGender,
    applicantPhone, applicantEmail, applicantAddress, fatherName, motherName,
    aadhaarNumber, existingDocNumber, purpose
  } = req.body;

  if (!serviceType || !applicantName)
    return res.status(400).json({ error: 'Service type and applicant name are required' });

  try {
    const trackingId = generateTrackingId(serviceType);
    const result = await pool.query(
      `INSERT INTO service_requests
        (tracking_id, user_id, service_type, sub_type, applicant_name, applicant_dob,
         applicant_gender, applicant_phone, applicant_email, applicant_address,
         father_name, mother_name, aadhaar_number, existing_doc_number, purpose)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
      [trackingId, req.user.id, serviceType, subType, applicantName, applicantDob || null,
       applicantGender, applicantPhone, applicantEmail, applicantAddress,
       fatherName, motherName, aadhaarNumber, existingDocNumber, purpose]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get my requests
router.get('/my', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM service_requests WHERE user_id=$1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Track by tracking ID (public)
router.get('/track/:trackingId', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT tracking_id, service_type, sub_type, applicant_name, status, admin_remarks, created_at, updated_at, appointment_date
       FROM service_requests WHERE tracking_id=$1`,
      [req.params.trackingId]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Tracking ID not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all requests (admin)
router.get('/all', auth, adminOnly, async (req, res) => {
  try {
    const { status, service_type } = req.query;
    let query = `SELECT sr.*, u.full_name as citizen_name, u.email as citizen_email
                 FROM service_requests sr JOIN users u ON sr.user_id = u.id WHERE 1=1`;
    const params = [];
    if (status) { params.push(status); query += ` AND sr.status=$${params.length}`; }
    if (service_type) { params.push(service_type); query += ` AND sr.service_type=$${params.length}`; }
    query += ' ORDER BY sr.created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single request
router.get('/:id', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT sr.*, u.full_name as citizen_name, u.email as citizen_email
       FROM service_requests sr JOIN users u ON sr.user_id = u.id WHERE sr.id=$1`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update status (admin)
router.put('/:id/status', auth, adminOnly, async (req, res) => {
  const { status, adminRemarks, appointmentDate } = req.body;
  try {
    const result = await pool.query(
      `UPDATE service_requests SET status=$1, admin_remarks=$2, appointment_date=$3, updated_at=NOW()
       WHERE id=$4 RETURNING *`,
      [status, adminRemarks, appointmentDate || null, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
