import { z } from 'zod';
import { RawFileMetadataSchema } from './film';

/** String-based form state used by admin-portal before submit */
export const FilmFormFieldsSchema = z.object({
	title: z.string(),
	description: z.string(),
	year: z.string(),
	durationMinutes: z.string(),
	tags: z.string(),
	priceUsd: z.string(),
	posterUrl: z.string(),
});

export type FilmFormFields = z.infer<typeof FilmFormFieldsSchema>;
export type FilmFormField = keyof FilmFormFields;

export function parseTagsInput(value: string): string[] {
	return value
		.split(',')
		.map((tag) => tag.trim())
		.filter(Boolean);
}

export function filmFormFieldsToMetadata(
	fields: FilmFormFields,
	fileType: string,
): z.infer<typeof RawFileMetadataSchema> {
	return RawFileMetadataSchema.parse({
		title: fields.title.trim(),
		description: fields.description.trim(),
		year: Number(fields.year),
		durationMinutes: Number(fields.durationMinutes),
		tags: parseTagsInput(fields.tags),
		priceUsd: Number(fields.priceUsd),
		posterUrl: fields.posterUrl.trim(),
		fileType,
	});
}

export function validateFilmField(
	field: keyof FilmFormFields | 'video',
	value: string,
	hasVideo = false,
): string | undefined {
	const currentYear = new Date().getFullYear();

	switch (field) {
		case 'title':
			if (!value.trim()) return 'Il titolo è obbligatorio';
			if (value.trim().length < 2) return 'Almeno 2 caratteri';
			return undefined;
		case 'description':
			if (!value.trim()) return 'La descrizione è obbligatoria';
			if (value.trim().length < 10) return 'Almeno 10 caratteri';
			return undefined;
		case 'year': {
			if (!value.trim()) return "L'anno è obbligatorio";
			const year = Number(value);
			if (Number.isNaN(year)) return 'Inserisci un numero valido';
			if (year < 1900 || year > currentYear) return `Deve essere tra 1900 e ${currentYear}`;
			return undefined;
		}
		case 'durationMinutes': {
			if (!value.trim()) return 'La durata è obbligatoria';
			const duration = Number(value);
			if (Number.isNaN(duration) || duration < 1) return 'Minimo 1 minuto';
			if (duration > 600) return 'Massimo 600 minuti';
			return undefined;
		}
		case 'priceUsd': {
			if (!value.trim()) return 'Il prezzo è obbligatorio';
			const price = Number(value);
			if (Number.isNaN(price) || price < 0) return 'Inserisci un prezzo valido';
			return undefined;
		}
		case 'posterUrl': {
			if (!value.trim()) return "L'URL del poster è obbligatorio";
			const result = RawFileMetadataSchema.shape.posterUrl.safeParse(value.trim());
			return result.success ? undefined : 'URL non valido';
		}
		case 'tags':
			return undefined;
		case 'video':
			return hasVideo ? undefined : 'Seleziona un file video';
	}
}

export function validateFilmFormFields(
	fields: FilmFormFields,
	hasVideo: boolean,
): Partial<Record<keyof FilmFormFields | 'video', string>> {
	const errors: Partial<Record<keyof FilmFormFields | 'video', string>> = {};

	for (const field of Object.keys(fields) as (keyof FilmFormFields)[]) {
		const error = validateFilmField(field, fields[field]);
		if (error) errors[field] = error;
	}

	const videoError = validateFilmField('video', '', hasVideo);
	if (videoError) errors.video = videoError;

	return errors;
}

export function isFilmFormValid(fields: FilmFormFields, hasVideo: boolean): boolean {
	return Object.keys(validateFilmFormFields(fields, hasVideo)).length === 0;
}

export function countValidFields(fields: FilmFormFields): number {
	return (Object.keys(fields) as (keyof FilmFormFields)[]).filter(
		(field) => fields[field].trim() && !validateFilmField(field, fields[field]),
	).length;
}
