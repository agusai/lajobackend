// Load .env file FIRST - must run before any other imports evaluate
require('dotenv').config();

import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes'; // Import laluan auth
import bookingRoutes from './routes/bookingRoutes'; // 1. Import laluan booking baru
import licenseRoutes from './routes/licenseRoutes';  // <-- Tambah ni
import paymentRoutes from './routes/paymentRoutes';  // <-- Tambah ni

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Sambungkan Laluan API (Prefix dengan /api)
app.use('/api/auth', authRoutes);
app.use('/api/booking', bookingRoutes); // 2. Daftarkan laluan booking di sini
app.use('/api/license', licenseRoutes);   // <-- Daftar endpoint lesen
app.use('/api/payment', paymentRoutes);   // <-- Daftar endpoint bayaran

// Route Asas (Health Check)
app.get('/', (req, res) => {
  res.json({ 
    status: 'success', 
    message: 'LAJO Backend API is running smoothly 🚀' 
  });
});

// Hidupkan Server
app.listen(PORT, () => {
  console.log(`[LAJO BACKEND]: Server sedang berjalan di http://localhost:${PORT}`);
});