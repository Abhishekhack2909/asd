import { Request, Response, NextFunction } from 'express';
import { verify } from '../utils/jwt';

export interface AuthedRequest extends Request {
  user?: any;
}

export function authMiddleware(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers['authorization'];
  if (header && header.startsWith('Bearer ')) {
    const token = header.substring(7);
    const user = verify(token);
    if (user) {
      req.user = user;
    }
  }
  // Gateway is permissive here: routes can enforce auth explicitly if needed.
  next();
}
