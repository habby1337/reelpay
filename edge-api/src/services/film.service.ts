import { filmFromRow, getLogger, S3Client, type AppKnex, type Film, type RawFileMetadata, type UploadUrlResponse } from '@habby1337/common';
import { FILMS } from '../CONSTS';
import { PlayResponse } from '../interfaces/film';
import { FilmModel } from '../models/film.model';
import { JobModel } from '../models/job.model';

class FilmService {
	constructor() {
		if (!process.env.S3_RAW_ITEMS_BUCKET_NAME || !process.env.S3_HLS_ITEMS_BUCKET_NAME) {
			getLogger().error('S3_RAW_ITEMS_BUCKET_NAME and S3_HLS_ITEMS_BUCKET_NAME are required');
			throw new Error('S3_RAW_ITEMS_BUCKET_NAME and S3_HLS_ITEMS_BUCKET_NAME are required');
		}
	}

	async getAll(db: AppKnex): Promise<Film[]> {
		const rows = await db('films').select('*');
		return rows.map(filmFromRow);
	}

	async getById(db: AppKnex, id: string): Promise<Film | undefined> {
		const row = await db('films').where({ id }).first();
		return row ? filmFromRow(row) : undefined;
	}

	async play(id: string): Promise<PlayResponse | undefined> {
		const film = FILMS.find((f) => f.id === id);
		if (!film) return undefined;
		return {
			filmId: film.id,
			hlsUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
			expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 4).toISOString(),
		};
	}

	async addRawFilm(
		db: AppKnex,
		uuid: string,
		filmData: RawFileMetadata,
		createdBy: string,
	): Promise<UploadUrlResponse> {
		const { fileType } = filmData;
		const key = `${uuid}_raw`;

		getLogger().debug({ component: 'film-service', message: 'Adding film', filmData });

		await FilmModel.addRawFilm(db, uuid, key, filmData);
		await JobModel.create(db, uuid, createdBy);

		const uploadUrl = await new S3Client(process.env.S3_RAW_ITEMS_BUCKET_NAME!).getUploadUrl(
			key,
			fileType,
		);

		return {
			url: uploadUrl.url,
			expiresAt: uploadUrl.expiresAt,
			id: key,
		};
	}
}

export default new FilmService();
