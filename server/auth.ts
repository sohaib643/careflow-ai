import express, { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const router = express.Router();

// Get prisma client passed from index or instantiate one.
// We'll just instantiate a new one here or export a function to attach it.
export const setupAuth = (prisma: PrismaClient) => {
  const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key';

  router.post('/login', async (req: Request, res: Response): Promise<any> => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const user = await prisma.user.findUnique({
        where: { email },
        include: { department: true }
      });

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      if (user.status !== 'Active') {
        return res.status(403).json({ error: 'Account is inactive' });
      }

      const token = jwt.sign(
        { id: user.id, role: user.role, email: user.email, organizationId: user.organizationId },
        JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
      );

      const userResponse = {
        id: user.id,
        organizationId: user.organizationId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        department: user.department?.name
      };

      res.json({ token, user: userResponse });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.get('/me', async (req: Request, res: Response): Promise<any> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const token = authHeader.split(' ')[1];
      const decoded: any = jwt.verify(token, JWT_SECRET);

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        include: { department: true }
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const userResponse = {
        id: user.id,
        organizationId: user.organizationId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        department: user.department?.name
      };

      res.json(userResponse);
    } catch (error) {
      console.error('Auth verify error:', error);
      res.status(401).json({ error: 'Invalid token' });
    }
  });

  router.post('/logout', (req: Request, res: Response) => {
    // In stateless JWT, logout is usually handled client side by removing the token.
    // We can just return success here.
    res.json({ success: true });
  });

  return router;
};

// Middleware to protect routes
export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Unauthorized: Missing token' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key';
    const decoded = jwt.verify(token, JWT_SECRET);
    
    (req as any).user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

// Middleware for role-based access
export const requireRoles = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).user;
    if (!user || !roles.includes(user.role)) {
      res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
      return;
    }
    next();
  };
};
