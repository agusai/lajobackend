import { Router } from 'express';
import { getAllMotorcycles, createBooking } from '../controllers/bookingController';

const router = Router();

// Endpoint untuk mobile panggil nanti: http://localhost:5000/api/booking/motorcycles
router.get('/motorcycles', getAllMotorcycles);
router.post('/create', createBooking);

export default router;