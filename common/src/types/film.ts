import type { FilmsRow, RawFilesRow } from '../db/types';
import type { Film, RawFile, RawFileMetadata } from '../schemas/film';

export type { Film, RawFile, RawFileMetadata } from '../schemas/film';

export function parseTags(tags: string): string[] {
	return tags
		.split(',')
		.map((t) => t.trim())
		.filter(Boolean);
}

export function filmFromRow(row: FilmsRow): Film {
	return {
		id: row.id,
		title: row.title,
		description: row.description,
		year: row.year,
		durationMinutes: row.duration_minutes,
		tags: parseTags(row.tags),
		priceUsd: Number(row.price_usd),
		posterUrl: row.poster_url,
		rawFileId: row.raw_file_id,
	};
}

export function filmToRow(
	film: Omit<Film, 'id' | 'rawFileId'> & { id?: string; rawFileId: string },
): Omit<FilmsRow, 'id'> & { id?: string } {
	return {
		id: film.id,
		title: film.title,
		description: film.description,
		year: film.year,
		duration_minutes: film.durationMinutes,
		tags: film.tags.join(','),
		price_usd: film.priceUsd.toFixed(2),
		poster_url: film.posterUrl,
		raw_file_id: film.rawFileId,
	};
}

export function rawFileFromRow(row: RawFilesRow): RawFile {
	const data =
		typeof row.data === 'string'
			? (JSON.parse(row.data) as RawFileMetadata)
			: row.data;

	return {
		id: row.id,
		s3Key: row.s3_key,
		data,
		createdAt: row.created_at,
		updatedAt: row.updated_at,
	};
}
