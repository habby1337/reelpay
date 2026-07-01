const ensureError = (err: any): Error => {
  if (err instanceof Error) return err;
  return new Error(String(err));
}

class DBError extends Error {
  constructor(err: any) {
    super(ensureError(err).message);
    this.name = 'DBError';
  }
}