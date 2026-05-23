import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

// 1. DAFTAR USER BAHARU
export const registerUser = async (req: Request, res: Response) => {
  const { email, password, name, phone } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ status: 'error', message: 'email, password, dan name diperlukan.' });
  }

  try {
    // Daftar ke Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, phone },
      },
    });

    if (error) {
      return res.status(400).json({ status: 'error', message: error.message });
    }

    // Masukkan rekod ke jadual users
    if (data.user) {
      const { error: insertError } = await supabase
        .from('users')
        .insert([
          {
            id: data.user.id,
            email,
            phone: phone || null,
            name,
            user_type: 'registered',
          },
        ]);

      if (insertError) {
        console.error('[AUTH]: Gagal masukkan ke jadual users:', insertError.message);
      }
    }

    return res.status(201).json({
      status: 'success',
      message: 'Akaun berjaya didaftarkan! Sila semak emel untuk pengesahan.',
      data: {
        id: data.user?.id,
        email: data.user?.email,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
};

// 2. LOGIN USER
export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ status: 'error', message: 'email dan password diperlukan.' });
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return res.status(400).json({ status: 'error', message: error.message });
    }

    // Ambil maklumat tambahan dari jadual users
    const { data: userData } = await supabase
      .from('users')
      .select('id, name, phone, user_type')
      .eq('id', data.user?.id)
      .single();

    return res.status(200).json({
      status: 'success',
      message: 'Log masuk berjaya!',
      token: data.session?.access_token,
      user: {
        id: data.user?.id,
        email: data.user?.email,
        name: userData?.name || data.user?.user_metadata?.name,
        phone: userData?.phone,
        user_type: userData?.user_type || 'registered',
        meta: data.user?.user_metadata,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
};
