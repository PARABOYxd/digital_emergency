import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { userRepository } from '../repositories/user.repo';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    sessionId?: string;
  };
}

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

  try {
    const decoded = jwt.verify(token, config.jwtSecret) as { userId: string, sessionId?: string };
    
    // Multi-device Logout: Check if sessionId matches the one in DB
    const user = await userRepository.findById(decoded.userId);
    
    if (!user || (decoded.sessionId && user.sessionId !== decoded.sessionId)) {
      return res.status(401).json({ error: 'Session expired. Logged in from another device.' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid or expired token.' });
  }
};
