"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFilms = getFilms;
exports.getFilmById = getFilmById;
exports.playFilm = playFilm;
const film_service_1 = __importDefault(require("../services/film.service"));
async function getFilms(req, res) {
    const films = await film_service_1.default.getAll();
    if (!films)
        return res.status(404).json({ error: 'No films found' });
    res.json(films);
}
async function getFilmById(req, res) {
    const { id } = req.params;
    const film = await film_service_1.default.getById(id);
    if (!film)
        return res.status(404).json({ error: 'Film not found' });
    res.json(film);
}
async function playFilm(req, res) {
    const { id } = req.params;
    const film = await film_service_1.default.play(id);
    res.json(film);
}
