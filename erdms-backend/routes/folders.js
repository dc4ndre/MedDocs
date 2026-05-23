const express = require('express');
const router = express.Router();
const db = require('../db');

// CREATE folder
router.post('/', (req, res) => {
  const { name, created_by, access } = req.body;

  // Validation
  if (!name) {
    return res.status(400).json({ message: 'Folder name is required.' });
  }

  db.query(
    'INSERT INTO folders (name, created_by, access) VALUES (?, ?, ?)',
    [name, created_by, access || 'public'],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Folder created successfully.' });
    }
  );
});

// GET public folders
router.get('/public', (req, res) => {
  db.query("SELECT * FROM folders WHERE access = 'public'", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET all folders
router.get('/', (req, res) => {
  db.query('SELECT * FROM folders', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// UPDATE folder
router.put('/:id', (req, res) => {
  const { name, access } = req.body;

  // Validation
  if (!name) {
    return res.status(400).json({ message: 'Folder name is required.' });
  }

  db.query(
    'UPDATE folders SET name=?, access=? WHERE id=?',
    [name, access, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Folder updated successfully.' });
    }
  );
});

// DELETE folder
router.delete('/:id', (req, res) => {
  db.query(
    'UPDATE documents SET folder_id = NULL WHERE folder_id = ?',
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      db.query('DELETE FROM folders WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Folder deleted successfully.' });
      });
    }
  );
});

module.exports = router;