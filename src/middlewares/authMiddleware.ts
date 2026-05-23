import { Request, Response, NextFunction } from 'express';
import { supabase } from '../config/supabase';

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ status: 'error', message: 'Token tidak ditemui. Sila log masuk.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return res.status(401).json({ status: 'error', message: 'Token tidak sah atau telah tamat tempoh.' });
    }

    (req as any).user = data.user;
    next();
  } catch (err: any) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
};