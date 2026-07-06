import type { AppKnex, RawFileMetadata } from '@habby1337/common';

export class FilmModel {
	static async addRawFilm(
		db: AppKnex,
		id: string,
		s3Key: string,
		metadata: RawFileMetadata,
	): Promise<void> {
		await db('raw_files').insert({
			id,
			s3_key: s3Key,
			data: metadata,
		});
	}
}
