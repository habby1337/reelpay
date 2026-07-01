"use client";

import { useCallback, useRef, useState } from "react";
import { CloudUpload, FileVideo, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatFileSize } from "@/lib/api";
import { Button } from "@/components/ui/button";

interface DropzoneProps {
	onFileSelected: (file: File) => void;
	onFileRemoved?: () => void;
	accept?: string;
	disabled?: boolean;
	selectedFile?: File | null;
}

export default function Dropzone({
	onFileSelected,
	onFileRemoved,
	accept = "video/mp4,video/quicktime",
	disabled = false,
	selectedFile = null,
}: DropzoneProps) {
	const [isDragging, setIsDragging] = useState(false);
	const [error, setError] = useState("");
	const inputRef = useRef<HTMLInputElement>(null);

	const validateFile = useCallback(
		(file: File) => {
			if (accept !== "*") {
				const allowedTypes = accept.split(",").map((t) => t.trim());
				const isValid = allowedTypes.some((type) => file.type === type);
				if (!isValid) {
					setError(`Tipo file non supportato. Consentiti: ${accept}`);
					return false;
				}
			}
			setError("");
			return true;
		},
		[accept],
	);

	const handleFile = useCallback(
		(file: File) => {
			if (disabled) return;
			if (!validateFile(file)) return;
			onFileSelected(file);
		},
		[disabled, validateFile, onFileSelected],
	);

	const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(false);
		const file = e.dataTransfer.files[0];
		if (file) handleFile(file);
	};

	return (
		<div className="w-full">
			<div
				onDragOver={(e) => {
					e.preventDefault();
					if (!disabled) setIsDragging(true);
				}}
				onDragLeave={(e) => {
					e.preventDefault();
					setIsDragging(false);
				}}
				onDrop={handleDrop}
				onClick={() => !disabled && inputRef.current?.click()}
				className={cn(
					"flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors",
					disabled && "cursor-not-allowed opacity-60",
					!disabled && "cursor-pointer",
					isDragging
						? "border-primary bg-primary/5"
						: "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50",
				)}
			>
				<div className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
					<CloudUpload className="size-6" />
				</div>
				<p className="text-sm font-medium">
					{isDragging ? "Rilascia il video qui" : "Trascina un video o clicca per selezionarlo"}
				</p>
				<p className="mt-1 text-xs text-muted-foreground">MP4, max consigliato 2 GB</p>
				<input
					ref={inputRef}
					type="file"
					accept={accept}
					className="hidden"
					disabled={disabled}
					onChange={(e) => {
						const file = e.target.files?.[0];
						if (file) handleFile(file);
						e.target.value = "";
					}}
				/>
			</div>

			{error && <p className="mt-2 text-sm text-destructive">{error}</p>}

			{selectedFile && (
				<div className="mt-3 flex items-center justify-between rounded-lg border bg-card px-3 py-2.5">
					<div className="flex min-w-0 items-center gap-3">
						<div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
							<FileVideo className="size-4 text-muted-foreground" />
						</div>
						<div className="min-w-0">
							<p className="truncate text-sm font-medium">{selectedFile.name}</p>
							<p className="text-xs text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
						</div>
					</div>
					{!disabled && onFileRemoved && (
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							onClick={(e) => {
								e.stopPropagation();
								onFileRemoved();
							}}
							aria-label="Rimuovi file"
						>
							<X className="size-4" />
						</Button>
					)}
				</div>
			)}
		</div>
	);
}
