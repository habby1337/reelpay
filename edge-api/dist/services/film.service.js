"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const CONSTS_1 = require("../CONSTS");
class FilmService {
    async getAll() {
        return CONSTS_1.FILMS;
    }
    async getById(id) {
        return CONSTS_1.FILMS.find(film => film.id === id);
    }
    async play(id) {
        const film = CONSTS_1.FILMS.find(film => film.id === id);
        if (!film)
            return undefined;
        return {
            filmId: film.id,
            hlsUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 4).toISOString(),
        };
    }
}
exports.default = new FilmService();
