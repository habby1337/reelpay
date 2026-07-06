import type { FilmFormFields } from '@habby1337/common/schemas';
import { parseTagsInput } from '@/lib/api';
import type { Film, FilmUpdatePayload } from '@/lib/types';

export function filmToFormFields(film: Film): FilmFormFields {
	return {
		title: film.title,
		description: film.description,
		year: String(film.year),
		durationMinutes: String(film.durationMinutes),
		tags: film.tags.join(', '),
		priceUsd: String(film.priceUsd),
		posterUrl: film.posterUrl,
	};
}

export function formFieldsToUpdatePayload(fields: FilmFormFields): FilmUpdatePayload {
	return {
		title: fields.title.trim(),
		description: fields.description.trim(),
		year: Number(fields.year),
		durationMinutes: Number(fields.durationMinutes),
		tags: parseTagsInput(fields.tags),
		priceUsd: Number(fields.priceUsd),
		posterUrl: fields.posterUrl.trim(),
	};
}

export function formatPrice(priceUsd: number): string {
	return `$${priceUsd.toFixed(2)}`;
}

export function formatDuration(minutes: number): string {
	const h = Math.floor(minutes / 60);
	const m = minutes % 60;
	return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
