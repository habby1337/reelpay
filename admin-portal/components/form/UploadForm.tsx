"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, DollarSign, Film, ImageIcon, Loader2, Sparkles, Tag, Upload } from "lucide-react";
import Dropzone from "@/components/form/DropZone";
import FilmPreview from "@/components/form/FilmPreview";
import FormField from "@/components/form/FormField";
import UploadProgress, { type UploadPhase } from "@/components/form/UploadProgress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, requestUploadUrl, toFilmMetadata, uploadFileToPresignedUrl } from "@/lib/api";
import {
	countValidFields,
	isFilmFormValid,
	type FilmFormField,
	type FilmFormFields,
	validateFilmField,
	validateFilmFormFields,
} from "@/lib/validation";
import { cn } from "@/lib/utils";

const initialForm: FilmFormFields = {
	title: "",
	description: "",
	year: "",
	durationMinutes: "",
	tags: "",
	priceUsd: "",
	posterUrl: "",
};

const REQUIRED_FIELDS: FilmFormField[] = ["title", "description", "year", "durationMinutes", "priceUsd", "posterUrl"];

function FormSection({
	icon: Icon,
	title,
	description,
	children,
}: {
	icon: React.ElementType;
	title: string;
	description?: string;
	children: React.ReactNode;
}) {
	return (
		<section className="space-y-4">
			<div className="flex items-start gap-3">
				<div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
					<Icon className="size-4" />
				</div>
				<div>
					<h2 className="text-sm font-semibold">{title}</h2>
					{description && <p className="text-xs text-muted-foreground">{description}</p>}
				</div>
			</div>
			<div className="pl-11">{children}</div>
		</section>
	);
}

export default function UploadForm() {
	const [form, setForm] = useState(initialForm);
	const [touched, setTouched] = useState<Partial<Record<FilmFormField | "video", boolean>>>({});
	const [submitAttempted, setSubmitAttempted] = useState(false);
	const [videoFile, setVideoFile] = useState<File | null>(null);
	const [phase, setPhase] = useState<UploadPhase>("idle");
	const [progress, setProgress] = useState(0);
	const [errorMessage, setErrorMessage] = useState("");
	const formRef = useRef<HTMLDivElement>(null);

	const fieldErrors = useMemo(() => validateFilmFormFields(form), [form]);

	const showError = useCallback(
		(field: FilmFormField | "video") => {
			if (field === "video") {
				return (touched.video || submitAttempted) && !videoFile ? "Seleziona un file video" : undefined;
			}
			if (!touched[field] && !submitAttempted) return undefined;
			return fieldErrors[field];
		},
		[fieldErrors, submitAttempted, touched, videoFile],
	);

	const showValid = useCallback(
		(field: FilmFormField) => {
			if (!touched[field] || fieldErrors[field]) return false;
			return Boolean(form[field].trim());
		},
		[fieldErrors, form, touched],
	);

	const touch = (field: FilmFormField | "video") => {
		setTouched((prev) => ({ ...prev, [field]: true }));
	};

	const updateField = (field: FilmFormField, value: string) => {
		setForm((prev) => ({ ...prev, [field]: value }));
		if (phase === "error") {
			setPhase("idle");
			setErrorMessage("");
		}
	};

	const scrollToFirstError = (errors: Partial<Record<FilmFormField | "video", boolean>>) => {
		const first = (["video", ...REQUIRED_FIELDS] as const).find((f) => errors[f]);
		if (!first) return;
		const el = document.getElementById(first === "video" ? "video-dropzone" : first);
		el?.scrollIntoView({ behavior: "smooth", block: "center" });
	};

	const handleUpload = async () => {
		setSubmitAttempted(true);
		setTouched({
			title: true,
			description: true,
			year: true,
			durationMinutes: true,
			priceUsd: true,
			posterUrl: true,
			video: true,
		});

		const errors = validateFilmFormFields(form);
		const hasVideo = Boolean(videoFile);

		if (Object.keys(errors).length > 0 || !hasVideo) {
			scrollToFirstError({
				...Object.fromEntries(Object.keys(errors).map((k) => [k, true])),
				video: !hasVideo,
			});
			return;
		}

		setPhase("registering");
		setProgress(0);
		setErrorMessage("");

		try {
			const metadata = toFilmMetadata(form);
			const uploadInfo = await requestUploadUrl({
				...metadata,
				fileName: videoFile!.name,
				fileType: videoFile!.type || "video/mp4",
			});

			setPhase("uploading");
			await uploadFileToPresignedUrl(uploadInfo.url, videoFile!, setProgress);
			setPhase("success");
		} catch (err) {
			setPhase("error");
			setErrorMessage(err instanceof ApiError ? err.message : "Upload non riuscito");
		}
	};

	const resetUpload = () => {
		setForm(initialForm);
		setTouched({});
		setSubmitAttempted(false);
		setVideoFile(null);
		setPhase("idle");
		setProgress(0);
		setErrorMessage("");
	};

	const isBusy = phase === "registering" || phase === "uploading";
	const isSuccess = phase === "success";
	const formValid = isFilmFormValid(form, Boolean(videoFile));
	const canSubmit = formValid && !isBusy;
	const validFieldCount = countValidFields(form);

	const missingItems = [
		!form.title.trim() && "titolo",
		!form.description.trim() && "descrizione",
		showError("year") && "anno",
		showError("durationMinutes") && "durata",
		showError("priceUsd") && "prezzo",
		showError("posterUrl") && "poster",
		!videoFile && "video",
	].filter(Boolean) as string[];

	return (
		<div ref={formRef} className="grid gap-8 lg:grid-cols-5 lg:gap-10">
			<div className="space-y-8 lg:col-span-3">
				<div className="rounded-2xl border border-border/60 bg-card/60 p-6 shadow-xl shadow-black/10 backdrop-blur-sm sm:p-8">
					<div className="mb-8 flex items-center justify-between">
						<div>
							<h2 className="text-xl font-semibold tracking-tight">Dettagli film</h2>
							<p className="mt-1 text-sm text-muted-foreground">
								{validFieldCount}/6 campi obbligatori validi
								{videoFile ? " · video selezionato" : " · video mancante"}
							</p>
						</div>
						<div className="hidden h-2 w-24 overflow-hidden rounded-full bg-muted sm:block">
							<div
								className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all"
								style={{ width: `${((validFieldCount + (videoFile ? 1 : 0)) / 7) * 100}%` }}
							/>
						</div>
					</div>

					<div className="space-y-8">
						<FormSection icon={Film} title="Informazioni base" description="Titolo e sinossi del film">
							<div className="space-y-4">
								<FormField id="title" label="Titolo" error={showError("title")} isValid={showValid("title")} showValid>
									<Input
										id="title"
										placeholder="Il nome del film"
										value={form.title}
										onChange={(e) => updateField("title", e.target.value)}
										onBlur={() => touch("title")}
										disabled={isBusy}
										aria-invalid={Boolean(showError("title"))}
										className="h-10 bg-background/50"
									/>
								</FormField>

								<FormField
									id="description"
									label="Descrizione"
									error={showError("description")}
									isValid={showValid("description")}
									showValid
									hint="Almeno 10 caratteri"
								>
									<Textarea
										id="description"
										placeholder="Sinossi del film"
										rows={4}
										value={form.description}
										onChange={(e) => updateField("description", e.target.value)}
										onBlur={() => touch("description")}
										disabled={isBusy}
										aria-invalid={Boolean(showError("description"))}
										className="resize-none bg-background/50"
									/>
								</FormField>
							</div>
						</FormSection>

						<FormSection icon={Sparkles} title="Catalogo" description="Anno, durata e prezzo">
							<div className="grid gap-4 sm:grid-cols-3">
								<FormField id="year" label="Anno" error={showError("year")} isValid={showValid("year")} showValid>
									<Input
										id="year"
										type="number"
										min={1900}
										max={new Date().getFullYear()}
										placeholder="2024"
										value={form.year}
										onChange={(e) => updateField("year", e.target.value)}
										onBlur={() => touch("year")}
										disabled={isBusy}
										aria-invalid={Boolean(showError("year"))}
										className="bg-background/50"
									/>
								</FormField>

								<FormField
									id="durationMinutes"
									label="Durata (min)"
									error={showError("durationMinutes")}
									isValid={showValid("durationMinutes")}
									showValid
								>
									<Input
										id="durationMinutes"
										type="number"
										min={1}
										placeholder="120"
										value={form.durationMinutes}
										onChange={(e) => updateField("durationMinutes", e.target.value)}
										onBlur={() => touch("durationMinutes")}
										disabled={isBusy}
										aria-invalid={Boolean(showError("durationMinutes"))}
										className="bg-background/50"
									/>
								</FormField>

								<FormField
									id="priceUsd"
									label="Prezzo USD"
									error={showError("priceUsd")}
									isValid={showValid("priceUsd")}
									showValid
								>
									<div className="relative">
										<DollarSign className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
										<Input
											id="priceUsd"
											type="number"
											min={0}
											step="0.01"
											placeholder="9.99"
											value={form.priceUsd}
											onChange={(e) => updateField("priceUsd", e.target.value)}
											onBlur={() => touch("priceUsd")}
											disabled={isBusy}
											aria-invalid={Boolean(showError("priceUsd"))}
											className="bg-background/50 pl-8"
										/>
									</div>
								</FormField>
							</div>
						</FormSection>

						<FormSection icon={Tag} title="Tag" description="Separati da virgola (opzionale)">
							<FormField id="tags" label="Tag" hint="Es. azione, drama, thriller">
								<Input
									id="tags"
									placeholder="azione, drama, thriller"
									value={form.tags}
									onChange={(e) => updateField("tags", e.target.value)}
									disabled={isBusy}
									className="bg-background/50"
								/>
							</FormField>
						</FormSection>

						<FormSection icon={ImageIcon} title="Poster" description="URL dell'immagine di copertina">
							<FormField
								id="posterUrl"
								label="URL poster"
								error={showError("posterUrl")}
								isValid={showValid("posterUrl")}
								showValid
								hint="Deve iniziare con http:// o https://"
							>
								<Input
									id="posterUrl"
									type="url"
									placeholder="https://example.com/poster.jpg"
									value={form.posterUrl}
									onChange={(e) => updateField("posterUrl", e.target.value)}
									onBlur={() => touch("posterUrl")}
									disabled={isBusy}
									aria-invalid={Boolean(showError("posterUrl"))}
									className="bg-background/50"
								/>
							</FormField>
						</FormSection>

						<FormSection icon={Upload} title="Video sorgente" description="File master da trasformare in HLS">
							<div id="video-dropzone">
								<FormField
									id="video"
									label="File video"
									error={showError("video")}
									isValid={Boolean(videoFile)}
									showValid={Boolean(videoFile)}
								>
									<Dropzone
										selectedFile={videoFile}
										disabled={isBusy || isSuccess}
										compact
										hasError={Boolean(showError("video"))}
										onFileSelected={(file) => {
											setVideoFile(file);
											touch("video");
											setPhase("idle");
											setErrorMessage("");
										}}
										onFileRemoved={() => {
											setVideoFile(null);
											touch("video");
											setPhase("idle");
											setErrorMessage("");
										}}
									/>
								</FormField>
							</div>
						</FormSection>
					</div>
				</div>

				<UploadProgress phase={phase} progress={progress} />

				{phase === "error" && (
					<div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3">
						<AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
						<div>
							<p className="text-sm font-medium text-destructive">Qualcosa è andato storto</p>
							<p className="mt-0.5 text-sm text-destructive/80">{errorMessage}</p>
						</div>
					</div>
				)}

				{isSuccess && (
					<div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
						<CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
						<div>
							<p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
								Film registrato e video caricato
							</p>
							<p className="mt-0.5 text-sm text-emerald-600/80 dark:text-emerald-400/80">
								Il file è su S3 e la pipeline di transcoding può partire.
							</p>
						</div>
					</div>
				)}

				<div className="flex flex-col items-end gap-2">
					{!canSubmit && !isBusy && !isSuccess && missingItems.length > 0 && submitAttempted && (
						<p className="text-xs text-muted-foreground">Completa: {missingItems.join(", ")}</p>
					)}
					<div className="flex justify-end gap-3">
						{isSuccess ? (
							<Button type="button" variant="outline" size="lg" onClick={resetUpload}>
								Aggiungi un altro film
							</Button>
						) : (
							<>
								<Button
									type="button"
									variant="ghost"
									size="lg"
									onClick={resetUpload}
									disabled={(!videoFile && !form.title) || isBusy}
								>
									Annulla
								</Button>
								<Button
									type="button"
									size="lg"
									onClick={handleUpload}
									disabled={isBusy}
									className={cn(
										"min-w-40 bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20 hover:opacity-90 disabled:opacity-40",
										isBusy && "min-w-44",
									)}
								>
									{phase === "registering" ? (
										<>
											<Loader2 className="animate-spin" />
											Registrazione…
										</>
									) : phase === "uploading" ? (
										<>
											<Loader2 className="animate-spin" />
											Upload {progress}%
										</>
									) : (
										<>
											<Upload />
											Pubblica film
										</>
									)}
								</Button>
							</>
						)}
					</div>
				</div>
			</div>

			<div className="lg:col-span-2">
				<div className="sticky top-24">
					<FilmPreview {...form} videoFileName={videoFile?.name} className={cn(isSuccess && "opacity-90")} />
				</div>
			</div>
		</div>
	);
}
