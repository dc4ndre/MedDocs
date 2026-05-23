const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all users
router.get('/', (req, res) => {
  db.query('SELECT id, name, email, role, status FROM users', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// UPDATE user
router.put('/:id', (req, res) => {
  const { name, role, status } = req.body;

  // Validation
  if (!name || !role || !status) {
    return res.status(400).json({ message: 'Name, role and status are required.' });
  }
  if (!['admin', 'user'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role.' });
  }
  if (!['active', 'inactive'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status.' });
  }

  db.query(
    'UPDATE users SET name=?, role=?, status=? WHERE id=?',
    [name, role, status, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'User updated successfully.' });
    }
  );
});

// DELETE user
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM users WHERE id=?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'User deleted successfully.' });
  });
});

module.exports = router;