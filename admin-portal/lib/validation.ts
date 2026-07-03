export type FilmFormFields = {
	title: string;
	description: string;
	year: string;
	durationMinutes: string;
	tags: string;
	priceUsd: string;
	posterUrl: string;
};

export type FilmFormField = keyof FilmFormFields;

export type FilmFormErrors = Partial<Record<FilmFormField | "video", string>>;

const currentYear = new Date().getFullYear();

export function validateFilmField(field: FilmFormField, value: string): string | undefined {
	switch (field) {
		case "title":
			if (!value.trim()) return "Il titolo è obbligatorio";
			if (value.trim().length < 2) return "Almeno 2 caratteri";
			return undefined;

		case "description":
			if (!value.trim()) return "La descrizione è obbligatoria";
			if (value.trim().length < 10) return "Almeno 10 caratteri";
			return undefined;

		case "year": {
			if (!value.trim()) return "L'anno è obbligatorio";
			const year = Number(value);
			if (Number.isNaN(year)) return "Inserisci un numero valido";
			if (year < 1900 || year > currentYear) return `Deve essere tra 1900 e ${currentYear}`;
			return undefined;
		}

		case "durationMinutes": {
			if (!value.trim()) return "La durata è obbligatoria";
			const duration = Number(value);
			if (Number.isNaN(duration) || duration < 1) return "Minimo 1 minuto";
			if (duration > 600) return "Massimo 600 minuti";
			return undefined;
		}

		case "priceUsd": {
			if (!value.trim()) return "Il prezzo è obbligatorio";
			const price = Number(value);
			if (Number.isNaN(price) || price < 0) return "Inserisci un prezzo valido";
			return undefined;
		}

		case "posterUrl": {
			if (!value.trim()) return "L'URL del poster è obbligatorio";
			try {
				const url = new URL(value.trim());
				if (!["http:", "https:"].includes(url.protocol)) return "Usa un URL http o https";
			} catch {
				return "URL non valido";
			}
			return undefined;
		}

		case "tags":
			return undefined;
	}
}

export function validateFilmFormFields(fields: FilmFormFields): FilmFormErrors {
	const errors: FilmFormErrors = {};

	for (const field of Object.keys(fields) as FilmFormField[]) {
		const error = validateFilmField(field, fields[field]);
		if (error) errors[field] = error;
	}

	return errors;
}

export function isFilmFormValid(fields: FilmFormFields, hasVideo: boolean): boolean {
	return Object.keys(validateFilmFormFields(fields)).length === 0 && hasVideo;
}

export function countValidFields(fields: FilmFormFields): number {
	return (Object.keys(fields) as FilmFormField[]).filter(
		(field) => fields[field].trim() && !validateFilmField(field, fields[field]),
	).length;
}

export function parseTagsInput(value: string): string[] {
	return value
		.split(",")
		.map((tag) => tag.trim())
		.filter(Boolean);
}
