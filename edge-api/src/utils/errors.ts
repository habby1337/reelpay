export const ensureError = (err: unknown): Error => {
  if (err instanceof Error) return err;
  return new Error(String(err));
};

export class DBError extends Error {
  constructor(err: unknown) {
    super(ensureError(err).message);
    this.name = 'DBError';
  }
}