"use strict";
const ensureError = (err) => {
    if (err instanceof Error)
        return err;
    return new Error(String(err));
};
class DBError extends Error {
    constructor(err) {
        super(ensureError(err).message);
        this.name = 'DBError';
    }
}
