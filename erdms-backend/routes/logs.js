const express = require('express');
const router = express.Router();
const db = require('../db');

// GET system statistics ← MUST be first
router.get('/stats', (req, res) => {
  const stats = {};

  db.query('SELECT COUNT(*) as total FROM users', (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    stats.totalUsers = result[0].total;

    db.query('SELECT COUNT(*) as total FROM documents', (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      stats.totalDocuments = result[0].total;

      db.query('SELECT COUNT(*) as total FROM folders', (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        stats.totalFolders = result[0].total;

        db.query("SELECT COUNT(*) as total FROM logs WHERE action = 'Logged in'", (err, result) => {
          if (err) return res.status(500).json({ error: err.message });
          stats.totalLogins = result[0].total;

          db.query("SELECT COUNT(*) as total FROM logs WHERE action LIKE 'Downloaded%'", (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            stats.totalDownloads = result[0].total;

            db.query("SELECT COUNT(*) as total FROM logs WHERE action LIKE 'Uploaded%'", (err, result) => {
              if (err) return res.status(500).json({ error: err.message });
              stats.totalUploads = result[0].total;

              db.query("SELECT COUNT(*) as total FROM users WHERE status = 'active'", (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                stats.activeUsers = result[0].total;

                res.json(stats);
              });
            });
          });
        });
      });
    });
  });
});

// GET logs by user ID ← MUST be before GET /
router.get('/user/:id', (req, res) => {
  db.query(
    'SELECT logs.*, users.name FROM logs JOIN users ON logs.user_id = users.id WHERE logs.user_id = ? ORDER BY logs.created_at DESC',
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// GET all logs (admin only)
router.get('/', (req, res) => {
  db.query(
    'SELECT logs.*, users.name FROM logs JOIN users ON logs.user_id = users.id ORDER BY logs.created_at DESC',
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// LOG an action
router.post('/', (req, res) => {
  const { user_id, action } = req.body;
  db.query(
    'INSERT INTO logs (user_id, action) VALUES (?, ?)',
    [user_id, action],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Log recorded' });
    }
  );
});

module.exports = router;