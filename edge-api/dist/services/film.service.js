"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const CONSTS_1 = require("../CONSTS");
class FilmService {
    async getAll() {
        return CONSTS_1.films;
    }
    async getById(id) {
        return CONSTS_1.films.find(film => film.id === id);
    }
    async play(id) {
        const film = CONSTS_1.films.find(film => film.id === id);
        if (!film)
            return null;
        return film.hlsUrl;
    }
}
exports.default = new FilmService();
