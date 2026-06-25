import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export function validateParams(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params as Record<string, string>);
    if (!result.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: result.error.message
      });
    }
    req.params = result.data as Record<string, string>;
    next();
  };
}