"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Upload } from "lucide-react";
import Dropzone from "@/components/form/DropZone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, uploadVideo } from "@/lib/api";
import { cn } from "@/lib/utils";

type UploadState = "idle" | "uploading" | "success" | "error";

export default function UploadForm() {
	const [videoFile, setVideoFile] = useState<File | null>(null);
	const [uploadState, setUploadState] = useState<UploadState>("idle");
	const [progress, setProgress] = useState(0);
	const [errorMessage, setErrorMessage] = useState("");

	const handleUpload = async () => {
		if (!videoFile) return;

		setUploadState("uploading");
		setProgress(0);
		setErrorMessage("");

		try {
			await uploadVideo(videoFile, setProgress);
			setUploadState("success");
		} catch (err) {
			setUploadState("error");
			setErrorMessage(err instanceof ApiError ? err.message : "Upload non riuscito");
		}
	};

	const resetUpload = () => {
		setVideoFile(null);
		setUploadState("idle");
		setProgress(0);
		setErrorMessage("");
	};

	const isUploading = uploadState === "uploading";
	const isSuccess = uploadState === "success";

	return (
		<Card className="w-full">
			<CardHeader>
				<CardTitle>Nuovo film</CardTitle>
				<CardDescription>
					Compila i metadati e carica il video sorgente. Il file verrà salvato nel bucket S3 raw.
				</CardDescription>
			</CardHeader>

			<CardContent className="flex flex-col gap-6">
				<div className="grid gap-4 sm:grid-cols-2">
					<div className="flex flex-col gap-2 sm:col-span-2">
						<Label htmlFor="title">Titolo</Label>
						<Input id="title" name="title" placeholder="Il nome del film" disabled={isUploading} />
					</div>

					<div className="flex flex-col gap-2 sm:col-span-2">
						<Label htmlFor="description">Descrizione</Label>
						<Textarea
							id="description"
							name="description"
							placeholder="Sinossi del film"
							rows={3}
							disabled={isUploading}
						/>
					</div>

					<div className="flex flex-col gap-2">
						<Label htmlFor="year">Anno</Label>
						<Input
							id="year"
							name="year"
							type="number"
							min={1900}
							max={new Date().getFullYear()}
							placeholder="2024"
							disabled={isUploading}
						/>
					</div>

					<div className="flex flex-col gap-2">
						<Label htmlFor="durationMinutes">Durata (minuti)</Label>
						<Input
							id="durationMinutes"
							name="durationMinutes"
							type="number"
							min={1}
							placeholder="120"
							disabled={isUploading}
						/>
					</div>

					<div className="flex flex-col gap-2">
						<Label htmlFor="tags">Tag</Label>
						<Input id="tags" name="tags" placeholder="azione, drama" disabled={isUploading} />
					</div>

					<div className="flex flex-col gap-2">
						<Label htmlFor="priceUsd">Prezzo (USD)</Label>
						<Input
							id="priceUsd"
							name="priceUsd"
							type="number"
							min={0}
							step="0.01"
							placeholder="9.99"
							disabled={isUploading}
						/>
					</div>

					<div className="flex flex-col gap-2 sm:col-span-2">
						<Label htmlFor="posterUrl">URL poster</Label>
						<Input id="posterUrl" name="posterUrl" type="url" placeholder="https://..." disabled={isUploading} />
					</div>
				</div>

				<div className="flex flex-col gap-2">
					<Label>Video sorgente</Label>
					<Dropzone
						selectedFile={videoFile}
						disabled={isUploading || isSuccess}
						onFileSelected={(file) => {
							setVideoFile(file);
							setUploadState("idle");
							setErrorMessage("");
						}}
						onFileRemoved={resetUpload}
					/>
				</div>

				{isUploading && (
					<div className="flex flex-col gap-2">
						<div className="flex items-center justify-between text-sm">
							<span className="text-muted-foreground">Caricamento in corso…</span>
							<span className="font-medium">{progress}%</span>
						</div>
						<div className="h-2 overflow-hidden rounded-full bg-muted">
							<div
								className="h-full rounded-full bg-primary transition-all duration-300"
								style={{ width: `${progress}%` }}
							/>
						</div>
					</div>
				)}

				{uploadState === "error" && (
					<p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
						{errorMessage}
					</p>
				)}

				{isSuccess && (
					<div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400">
						<CheckCircle2 className="size-4 shrink-0" />
						Video caricato con successo su S3.
					</div>
				)}
			</CardContent>

			<CardFooter className="flex justify-end gap-2 border-t">
				{isSuccess ? (
					<Button type="button" variant="outline" onClick={resetUpload}>
						Carica un altro video
					</Button>
				) : (
					<>
						<Button type="button" variant="outline" onClick={resetUpload} disabled={!videoFile || isUploading}>
							Annulla
						</Button>
						<Button
							type="button"
							onClick={handleUpload}
							disabled={!videoFile || isUploading}
							className={cn(isUploading && "min-w-36")}
						>
							{isUploading ? (
								<>
									<Loader2 className="animate-spin" />
									Caricamento…
								</>
							) : (
								<>
									<Upload />
									Carica video
								</>
							)}
						</Button>
					</>
				)}
			</CardFooter>
		</Card>
	);
}
