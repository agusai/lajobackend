import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

// 1. AMBIL SENARAI MOTOR YANG AVAILABLE
export const getAllMotorcycles = async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('motorcycles')
      .select('*')
      .eq('status', 'available')
      .gt('available_stock', 0)
      .order('daily_price', { ascending: true });

    if (error) {
      return res.status(400).json({ status: 'error', message: error.message });
    }

    return res.status(200).json({ status: 'success', data });
  } catch (err: any) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
};

// 2. BUAT TEMPAHAN BAHARU (CREATE BOOKING)
export const createBooking = async (req: Request, res: Response) => {
  const {
    userId,
    motorcycleId,
    guestName,
    guestPhone,
    guestWhatsapp,
    pickupDate,
    returnDate,
    rentalDurationHours,
    pickupLocation,
    returnLocation,
    requiresDelivery,
    deliveryFee,
    dailyRate,
    hourlyRate,
    rentalPrice,
    securityDeposit,
    additionalCharges,
    totalPrice,
    specialRequests,
  } = req.body;

  if (!motorcycleId || !pickupDate || !returnDate || !rentalPrice || !totalPrice) {
    return res.status(400).json({
      status: 'error',
      message: 'motorcycleId, pickupDate, returnDate, rentalPrice, dan totalPrice diperlukan.',
    });
  }

  try {
    const { data, error } = await supabase
      .from('bookings')
      .insert([
        {
          user_id: userId || null,
          motorcycle_id: motorcycleId,
          guest_name: guestName || null,
          guest_phone: guestPhone || null,
          guest_whatsapp: guestWhatsapp || null,
          pickup_date: pickupDate,
          return_date: returnDate,
          rental_duration_hours: rentalDurationHours,
          pickup_location: pickupLocation || null,
          return_location: returnLocation || null,
          requires_delivery: requiresDelivery ?? false,
          delivery_fee: deliveryFee || 0,
          daily_rate: dailyRate || null,
          hourly_rate: hourlyRate || null,
          rental_price: rentalPrice,
          security_deposit: securityDeposit ?? 50,
          additional_charges: additionalCharges || 0,
          total_price: totalPrice,
          special_requests: specialRequests || null,
          status: 'pending',
        },
      ])
      .select();

    if (error) {
      return res.status(400).json({ status: 'error', message: error.message });
    }

    return res.status(201).json({
      status: 'success',
      message: 'Tempahan berjaya direkodkan! Sila teruskan ke fasa pembayaran.',
      data: data[0],
    });
  } catch (err: any) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
};
