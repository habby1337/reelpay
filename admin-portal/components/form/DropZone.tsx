"use client";

import { useCallback, useRef, useState } from "react";
import { CloudUpload, FileVideo, HardDrive, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatFileSize } from "@/lib/api";
import { Button } from "@/components/ui/button";

interface DropzoneProps {
	onFileSelected: (file: File) => void;
	onFileRemoved?: () => void;
	accept?: string;
	disabled?: boolean;
	selectedFile?: File | null;
	compact?: boolean;
	hasError?: boolean;
}

export default function Dropzone({
	onFileSelected,
	onFileRemoved,
	accept = "video/mp4,video/quicktime",
	disabled = false,
	selectedFile = null,
	compact = false,
	hasError = false,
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
					setError(`Tipo file non supportato. Consentiti: MP4, MOV`);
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

	if (selectedFile) {
		return (
			<div className="w-full">
				<div
					className={cn(
						"relative overflow-hidden rounded-xl border bg-primary/5",
						hasError ? "border-destructive/50" : "border-primary/30",
						compact ? "p-4" : "p-5",
					)}
				>
					<div className="flex items-start gap-4">
						<div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
							<FileVideo className="size-6" />
						</div>
						<div className="min-w-0 flex-1">
							<p className="truncate font-medium">{selectedFile.name}</p>
							<div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
								<span className="flex items-center gap-1">
									<HardDrive className="size-3" />
									{formatFileSize(selectedFile.size)}
								</span>
								<span>{selectedFile.type || "video/mp4"}</span>
							</div>
						</div>
						{!disabled && onFileRemoved && (
							<Button
								type="button"
								variant="ghost"
								size="icon-sm"
								onClick={onFileRemoved}
								aria-label="Rimuovi file"
								className="shrink-0 text-muted-foreground hover:text-foreground"
							>
								<X className="size-4" />
							</Button>
						)}
					</div>
					<div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-primary/0 via-primary/60 to-accent/0" />
				</div>
				{error && <p className="mt-2 text-sm text-destructive">{error}</p>}
			</div>
		);
	}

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
					"group relative flex flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-all duration-200",
					compact ? "p-6" : "p-10",
					disabled && "cursor-not-allowed opacity-50",
					!disabled && "cursor-pointer",
					hasError && !isDragging && "border-destructive/50 bg-destructive/5",
					isDragging
						? "scale-[1.01] border-primary bg-primary/10 shadow-lg shadow-primary/10"
						: !hasError && "border-border/80 bg-card/40 hover:border-primary/40 hover:bg-card/60",
				)}
			>
				<div
					className={cn(
						"mb-3 flex items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 text-primary transition-transform duration-200 group-hover:scale-110",
						compact ? "size-10" : "size-14",
					)}
				>
					<CloudUpload className={compact ? "size-5" : "size-7"} />
				</div>
				<p className={cn("font-medium", compact ? "text-sm" : "text-base")}>
					{isDragging ? "Rilascia qui" : "Trascina il video o clicca"}
				</p>
				<p className="mt-1.5 text-xs text-muted-foreground">MP4 · MOV · max 2 GB consigliato</p>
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
		</div>
	);
}
