import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

// 1. SIMPAN DATA LESEN YANG DIUPLOAD
export const uploadLicense = async (req: Request, res: Response) => {
  const { userId, bookingId, imageUrl, licenseNumber, fullName, expiryDate, licenseClass } = req.body;

  try {
    const { data, error } = await supabase
      .from('licenses')
      .insert([
        {
          user_id: userId,
          booking_id: bookingId || null,
          image_url: imageUrl,
          license_number: licenseNumber,
          full_name: fullName,
          expiry_date: expiryDate,
          license_class: licenseClass,
          verification_status: 'pending' // Bermula dengan pending sebelum di-verify admin/OCR
        }
      ])
      .select();

    if (error) {
      return res.status(400).json({ status: 'error', message: error.message });
    }

    return res.status(201).json({
      status: 'success',
      message: 'Lesen berjaya dimuat naik dan sedang dalam proses semakan.',
      data: data[0]
    });
  } catch (err: any) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
};

// 2. SEMAK STATUS LESEN USER
export const getLicenseStatus = async (req: Request, res: Response) => {
  const { userId } = req.params;

  try {
    const { data, error } = await supabase
      .from('licenses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1);

    if (error) {
      return res.status(400).json({ status: 'error', message: error.message });
    }

    if (!data || data.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Tiada rekod lesen dijumpai untuk user ini.' });
    }

    return res.status(200).json({ status: 'success', data: data[0] });
  } catch (err: any) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
};
