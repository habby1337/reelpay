import { films } from '../CONSTS';

class FilmService {
  async getAll() { 
    return films;
  }

  async getById(id: string) {
    return films.find(film => film.id === id);
  }

  async play(id: string) {
    const film = films.find(film => film.id === id);
    if (!film) return null;
    return film.hlsUrl;
  }
}

export default new FilmService();