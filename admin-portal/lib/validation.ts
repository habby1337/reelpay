import {
	type FilmFormField,
	type FilmFormFields,
	RawFileMetadataSchema,
} from '@habby1337/common/schemas';

export type { FilmFormField, FilmFormFields };

/**
 * English validation messages for the admin portal. The validation rules mirror
 * RawFileMetadataSchema in @habby1337/common (whose helper messages are Italian).
 */
export function validateFilmField(
	field: FilmFormField | 'video',
	value: string,
	hasVideo = false,
): string | undefined {
	const currentYear = new Date().getFullYear();

	switch (field) {
		case 'title':
			if (!value.trim()) return 'Title is required';
			if (value.trim().length < 2) return 'At least 2 characters';
			return undefined;
		case 'description':
			if (!value.trim()) return 'Description is required';
			if (value.trim().length < 10) return 'At least 10 characters';
			return undefined;
		case 'year': {
			if (!value.trim()) return 'Year is required';
			const year = Number(value);
			if (Number.isNaN(year)) return 'Enter a valid number';
			if (year < 1900 || year > currentYear) return `Must be between 1900 and ${currentYear}`;
			return undefined;
		}
		case 'durationMinutes': {
			if (!value.trim()) return 'Duration is required';
			const duration = Number(value);
			if (Number.isNaN(duration) || duration < 1) return 'At least 1 minute';
			if (duration > 600) return 'At most 600 minutes';
			return undefined;
		}
		case 'priceUsd': {
			if (!value.trim()) return 'Price is required';
			const price = Number(value);
			if (Number.isNaN(price) || price < 0) return 'Enter a valid price';
			return undefined;
		}
		case 'posterUrl': {
			if (!value.trim()) return 'Poster URL is required';
			const result = RawFileMetadataSchema.shape.posterUrl.safeParse(value.trim());
			return result.success ? undefined : 'Invalid URL';
		}
		case 'tags':
			return undefined;
		case 'video':
			return hasVideo ? undefined : 'Select a video file';
	}
}

export function validateFilmFormFields(
	fields: FilmFormFields,
	hasVideo: boolean,
): Partial<Record<FilmFormField | 'video', string>> {
	const errors: Partial<Record<FilmFormField | 'video', string>> = {};

	for (const field of Object.keys(fields) as FilmFormField[]) {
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
	return (Object.keys(fields) as FilmFormField[]).filter(
		(field) => fields[field].trim() && !validateFilmField(field, fields[field]),
	).length;
}
