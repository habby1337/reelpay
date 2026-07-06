import { QueryError } from 'mysql2';

// Node.js-specific error utilities
export const isQueryError = (e: unknown): e is QueryError => {
  return !!(e as QueryError).code && typeof (e as QueryError).code === 'string';
};

export const ensureError = (err: unknown): Error => {
  if (err instanceof Error) return err;
  return new Error(String(err));
};

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class BadRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BadRequestError';
  }
}