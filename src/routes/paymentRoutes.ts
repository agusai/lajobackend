import { Router } from 'express';
import { createPayment, handlePaymentCallback } from '../controllers/paymentController';

const router = Router();

router.post('/checkout', createPayment);
router.post('/callback', handlePaymentCallback); // Billplz akan tembak ke URL ni nanti

export default router;
