import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

// 1. REKOD TRANSAKSI PEMBAYARAN BAHARU
export const createPayment = async (req: Request, res: Response) => {
  const { bookingId, userId, amount, paymentMethod } = req.body;

  if (!bookingId || !amount) {
    return res.status(400).json({ status: 'error', message: 'bookingId dan amount diperlukan.' });
  }

  try {
    const isCashPayment = paymentMethod === 'counter';

    const { data, error } = await supabase
      .from('payments')
      .insert([
        {
          booking_id: bookingId,
          user_id: userId || null,
          amount,
          payment_method: paymentMethod || 'billplz',
          // FPX tunggu callback Billplz; counter bayar tunai semasa ambil motor
          status: 'pending',
          billplz_id: isCashPayment ? null : null, // Akan diisi oleh integrasi Billplz sebenar
          billplz_url: isCashPayment ? null : null,
        },
      ])
      .select();

    if (error) {
      return res.status(400).json({ status: 'error', message: error.message });
    }

    // Kalau bayar tunai, terus kemas kini status booking kepada 'confirmed'
    if (isCashPayment) {
      await supabase
        .from('bookings')
        .update({ status: 'confirmed' })
        .eq('id', bookingId);
    }

    return res.status(201).json({
      status: 'success',
      message: isCashPayment
        ? 'Tempahan disahkan. Sila bayar tunai semasa pengambilan motor.'
        : 'Rekod pembayaran berjaya dicipta. Sila selesaikan pembayaran FPX.',
      data: data[0],
    });
  } catch (err: any) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
};

// 2. WEBHOOK / CALLBACK DARI BILLPLZ SELEPAS PEMBAYARAN FPX
export const handlePaymentCallback = async (req: Request, res: Response) => {
  const { id, paid, x_signature } = req.body;

  if (!id) {
    return res.status(400).json({ status: 'error', message: 'Parameter id diperlukan.' });
  }

  try {
    const paymentStatus = paid === 'true' ? 'completed' : 'failed';

    const { data, error } = await supabase
      .from('payments')
      .update({ status: paymentStatus, updated_at: new Date() })
      .eq('billplz_id', id)
      .select();

    if (error) {
      return res.status(400).json({ status: 'error', message: error.message });
    }

    if (paymentStatus === 'completed' && data && data.length > 0) {
      await supabase
        .from('bookings')
        .update({ status: 'confirmed' })
        .eq('id', data[0].booking_id);
    }

    return res.status(200).json({
      status: 'success',
      message: 'Status pembayaran berjaya dikemas kini.',
    });
  } catch (err: any) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
};
