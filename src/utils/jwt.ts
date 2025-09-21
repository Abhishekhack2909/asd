import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface JwtUser {
  sub: string; // user id
  role?: string;
  [key: string]: any;
}

export function sign(payload: JwtUser, expiresIn: string | number = '1h') {
  return (jwt.sign as any)(payload, config.jwtSecret, { expiresIn });
}

export function verify(token: string): JwtUser | null {
  try {
    return jwt.verify(token, config.jwtSecret) as JwtUser;
  } catch {
    return null;
  }
}
