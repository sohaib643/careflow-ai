import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

export const auditLogger = (prisma: PrismaClient) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // We only want to log state-changing requests
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      // Capture the original send to log after response
      const originalSend = res.json;
      
      res.json = function (body) {
        // Restore original to prevent loop
        res.json = originalSend;
        
        // Log asynchronously so it doesn't block the response
        try {
          const user = (req as any).user;
          if (user && res.statusCode >= 200 && res.statusCode < 300) {
            // Determine entity from path (e.g., /api/patients/123 -> patients)
            const pathParts = req.path.split('/');
            const entity = pathParts[1] || 'unknown'; // assumes mounted at /api so req.path is /patients
            const entityId = req.params.id || body?.id || 'unknown';
            
            prisma.auditLog.create({
              data: {
                organizationId: user.organizationId,
                userId: user.id,
                action: req.method,
                entity: entity,
                entityId: entityId,
                metadata: {
                  url: req.originalUrl,
                  ip: req.ip,
                  body: req.method !== 'DELETE' ? req.body : undefined
                }
              }
            }).catch(err => console.error('Failed to write audit log:', err));
          }
        } catch (err) {
          console.error('Audit log error:', err);
        }
        
        return originalSend.call(this, body);
      };
    }
    
    next();
  };
};
