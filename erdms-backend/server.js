const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const { verifyToken, verifyAdmin } = require('./middleware/auth');

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Public routes (no token needed)
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// Protected routes (token required)
const userRoutes = require('./routes/users');
const documentRoutes = require('./routes/documents');
const folderRoutes = require('./routes/folders');
const logRoutes = require('./routes/logs');

app.use('/api/users', verifyToken, userRoutes);
app.use('/api/documents', verifyToken, documentRoutes);
app.use('/api/folders', verifyToken, folderRoutes);
app.use('/api/logs', verifyToken, logRoutes);

// Start server
app.listen(3000, () => {
  console.log('Server running on port 3000');
});