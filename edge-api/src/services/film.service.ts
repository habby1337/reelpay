import { FILMS } from '../CONSTS';
import { Film, PlayResponse } from '../interfaces/film';

class FilmService {
  async getAll(): Promise<Film[]> { 
    return FILMS;
  }

  async getById(id: string): Promise<Film | undefined> {
    return FILMS.find(film => film.id === id);
  }

  async play(id: string): Promise<PlayResponse | undefined> {
    const film = FILMS.find(film => film.id === id);
    if (!film) return undefined;
    return {
      filmId: film.id,
      hlsUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 4).toISOString(),
    };
  }
}

export default new FilmService();