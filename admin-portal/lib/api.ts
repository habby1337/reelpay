const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export type UploadUrlResponse = {
	url: string;
	expiresAt: string;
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

export async function getUploadUrl(key: string, fileType: string): Promise<UploadUrlResponse> {
	const params = new URLSearchParams({
		key,
		fileType: fileType || "video/mp4",
	});

	const res = await fetch(`${API_URL}/api/films/upload-url?${params}`);
	const body = await res.json().catch(() => ({}));

	if (!res.ok) {
		throw new ApiError(body.error ?? body.details ?? `Request failed (${res.status})`, res.status);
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
			reject(new ApiError(`Upload failed (${xhr.status})`, xhr.status));
		};

		xhr.onerror = () => reject(new ApiError("Network error during upload"));
		xhr.send(file);
	});
}

export async function uploadVideo(
	file: File,
	onProgress?: (percent: number) => void,
): Promise<UploadUrlResponse> {
	const { url, expiresAt } = await getUploadUrl(file.name, file.type || "video/mp4");
	await uploadFileToPresignedUrl(url, file, onProgress);
	return { url, expiresAt };
}

export function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
