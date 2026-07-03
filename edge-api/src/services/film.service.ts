import { getLogger, S3Client } from '@habby1337/common'
import { FILMS } from '../CONSTS';
import { Film, PlayResponse, RawFileData, TransformStatus } from '../interfaces/film';

class FilmService {
  constructor() {
    if (!process.env.S3_RAW_ITEMS_BUCKET_NAME || !process.env.S3_HLS_ITEMS_BUCKET_NAME) {
      getLogger().error('S3_RAW_ITEMS_BUCKET_NAME and S3_HLS_ITEMS_BUCKET_NAME are required');
      throw new Error('S3_RAW_ITEMS_BUCKET_NAME and S3_HLS_ITEMS_BUCKET_NAME are required');
    }
  }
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
  
  async getUploadUrl(key: string, fileType: string): Promise<{ url: string, expiresAt: string }> {
    const uploadUrl = await new S3Client(process.env.S3_RAW_ITEMS_BUCKET_NAME!).getUploadUrl(key, fileType);
    return uploadUrl;
  }

  async add(status: TransformStatus, title: RawFileData['title'], description: RawFileData['description'], year: RawFileData['year'], durationMinutes: RawFileData['durationMinutes'], tags: RawFileData['tags'], priceUsd: RawFileData['priceUsd'], posterUrl: RawFileData['posterUrl']): Promise<void> {

  
  }
}

export default new FilmService();