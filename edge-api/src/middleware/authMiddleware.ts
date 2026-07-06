import jwt from 'jsonwebtoken'
import { Request, Response, NextFunction, RequestHandler } from 'express'
import { getLogger,RoleName } from '@habby1337/common';

interface AuthRequest extends Request {
  user?: any;
}

export const authenticateJWT = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(403).json({ message: 'Authorization required'})
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = decoded;
    next();
  } catch (error) {
    getLogger().error({ message: 'Invalid token', error });
    return res.status(401).json({ message: 'Invalid token' });
  }
}

export const requiredRole = (role: RoleName): RequestHandler => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user?.roles.includes(role)) {
      return res.status(403).json({ message: 'You are not authorized to access this resource' })
    }
    next();
  }
}