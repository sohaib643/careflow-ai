import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

export const withTenant = (basePrisma: PrismaClient) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    
    // If the user is authenticated and has an organizationId
    if (user && user.organizationId) {
      // Create a tenant-scoped prisma client
      const tenantPrisma = basePrisma.$extends({
        query: {
          $allModels: {
            async $allOperations({ model, operation, args, query }) {
              // Ensure we only scope models that actually have organizationId
              // The models that DO NOT have organizationId are: Organization, User (user's own org can be different?), etc.
              // We'll skip User and Organization from auto-scoping and handle manually if needed,
              // or just scope everything that has organizationId.
              const globalModels = ['Organization'];
              
              if (!globalModels.includes(model)) {
                args.where = { ...args.where, organizationId: user.organizationId };
                
                if (['create', 'createMany'].includes(operation)) {
                  if (args.data) {
                    if (Array.isArray(args.data)) {
                      args.data = args.data.map(d => ({ ...d, organizationId: user.organizationId }));
                    } else {
                      args.data.organizationId = user.organizationId;
                    }
                  }
                }
                
                if (['upsert'].includes(operation)) {
                  if (args.create) {
                    args.create.organizationId = user.organizationId;
                  }
                }
              }
              
              return query(args);
            }
          }
        }
      });
      
      (req as any).prisma = tenantPrisma;
    } else {
      // Unauthenticated or no organization, just use base (e.g. for login/register)
      (req as any).prisma = basePrisma;
    }
    
    next();
  };
};
