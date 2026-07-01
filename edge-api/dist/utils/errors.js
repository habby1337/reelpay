"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DBError = exports.ensureError = void 0;
const ensureError = (err) => {
    if (err instanceof Error)
        return err;
    return new Error(String(err));
};
exports.ensureError = ensureError;
class DBError extends Error {
    constructor(err) {
        super((0, exports.ensureError)(err).message);
        this.name = 'DBError';
    }
}
exports.DBError = DBError;
