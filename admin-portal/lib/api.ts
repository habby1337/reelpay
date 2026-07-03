import type { FilmFormFields } from "./validation";
import { parseTagsInput } from "./validation";

export { parseTagsInput } from "./validation";

export const API_URL =
	process.env.NEXT_PUBLIC_API_URL ??
	(typeof window !== "undefined" ? "http://api.localhost" : "");

export type FilmMetadata = {
	title: string;
	description: string;
	year: number;
	durationMinutes: number;
	tags: string[];
	priceUsd: number;
	posterUrl: string;
};

export type FilmUploadRequest = FilmMetadata & {
	fileName: string;
	fileType: string;
};

export type UploadUrlResponse = {
	url: string;
	expiresAt: string;
	id?: string;
};

export class ApiError extends Error {
	constructor(
		message: string,
		public readonly status?: number,
	) {
		super(message);
		this.name = "ApiError";
	}
}

async function parseResponseBody(res: Response): Promise<Record<string, unknown>> {
	const contentType = res.headers.get("content-type") ?? "";

	if (contentType.includes("application/json")) {
		return (await res.json().catch(() => ({}))) as Record<string, unknown>;
	}

	const text = await res.text().catch(() => "");

	if (text.trimStart().startsWith("<!DOCTYPE") || text.trimStart().startsWith("<html")) {
		if (res.status === 404) {
			throw new ApiError(
				`API non trovata (${API_URL || "URL non configurato"}). Verifica che edge-api sia avviato.`,
				res.status,
			);
		}
		throw new ApiError(`Risposta non valida dal server (${res.status})`, res.status);
	}

	try {
		return JSON.parse(text) as Record<string, unknown>;
	} catch {
		throw new ApiError(text || `Request failed (${res.status})`, res.status);
	}
}

export async function requestUploadUrl(payload: FilmUploadRequest): Promise<UploadUrlResponse> {
	if (!API_URL) {
		throw new ApiError("NEXT_PUBLIC_API_URL non configurato");
	}

	const res = await fetch(`${API_URL}/api/films`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});

	const body = await parseResponseBody(res);

	if (!res.ok) {
		const message =
			(typeof body.error === "string" && body.error) ||
			(typeof body.details === "string" && body.details) ||
			`Request failed (${res.status})`;
		throw new ApiError(message, res.status);
	}

	return body as UploadUrlResponse;
}

export function uploadFileToPresignedUrl(
	url: string,
	file: File,
	onProgress?: (percent: number) => void,
): Promise<void> {
	return new Promise((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open("PUT", url);
		xhr.setRequestHeader("Content-Type", file.type || "video/mp4");

		xhr.upload.onprogress = (event) => {
			if (!event.lengthComputable || !onProgress) return;
			onProgress(Math.round((event.loaded / event.total) * 100));
		};

		xhr.onload = () => {
			if (xhr.status >= 200 && xhr.status < 300) {
				resolve();
				return;
			}
			reject(new ApiError(`Upload su S3 fallito (${xhr.status})`, xhr.status));
		};

		xhr.onerror = () => reject(new ApiError("Errore di rete durante l'upload del video"));
		xhr.send(file);
	});
}

export async function uploadVideo(
	metadata: FilmMetadata,
	file: File,
	onProgress?: (percent: number) => void,
): Promise<UploadUrlResponse> {
	const uploadInfo = await requestUploadUrl({
		...metadata,
		fileName: file.name,
		fileType: file.type || "video/mp4",
	});
	await uploadFileToPresignedUrl(uploadInfo.url, file, onProgress);
	return uploadInfo;
}

export function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function toFilmMetadata(fields: FilmFormFields): FilmMetadata {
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
