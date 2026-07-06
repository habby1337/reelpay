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
import { ApiError, uploadVideo } from "@/lib/api";
import {
	countValidFields,
	isFilmFormValid,
	type FilmFormField,
	type FilmFormFields,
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

	const fieldErrors = useMemo(() => validateFilmFormFields(form, Boolean(videoFile)), [form, videoFile]);

	const showError = useCallback(
		(field: FilmFormField | "video") => {
			if (field === "video") {
				return (touched.video || submitAttempted) && !videoFile ? "Select a video file" : undefined;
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

		const hasVideo = Boolean(videoFile);
		const errors = validateFilmFormFields(form, hasVideo);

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
			await uploadVideo(form, videoFile!, (p) => {
				setPhase("uploading");
				setProgress(p);
			});
			setPhase("success");
		} catch (err) {
			setPhase("error");
			setErrorMessage(err instanceof ApiError ? err.message : "Upload failed");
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
		!form.title.trim() && "title",
		!form.description.trim() && "description",
		showError("year") && "year",
		showError("durationMinutes") && "duration",
		showError("priceUsd") && "price",
		showError("posterUrl") && "poster",
		!videoFile && "video",
	].filter(Boolean) as string[];

	return (
		<div ref={formRef} className="grid gap-8 lg:grid-cols-5 lg:gap-10">
			<div className="space-y-8 lg:col-span-3">
				<div className="rounded-2xl border border-border/60 bg-card/60 p-6 shadow-xl shadow-black/10 backdrop-blur-sm sm:p-8">
					<div className="mb-8 flex items-center justify-between">
						<div>
							<h2 className="text-xl font-semibold tracking-tight">Film details</h2>
							<p className="mt-1 text-sm text-muted-foreground">
								{validFieldCount}/6 required fields valid
								{videoFile ? " · video selected" : " · video missing"}
							</p>
						</div>
						<div className="hidden h-2 w-24 overflow-hidden rounded-full bg-muted sm:block">
							<div
								className="h-full rounded-full bg-primary transition-all"
								style={{ width: `${((validFieldCount + (videoFile ? 1 : 0)) / 7) * 100}%` }}
							/>
						</div>
					</div>

					<div className="space-y-8">
						<FormSection icon={Film} title="Basic info" description="Title and synopsis of the film">
							<div className="space-y-4">
								<FormField id="title" label="Title" error={showError("title")} isValid={showValid("title")} showValid>
									<Input
										id="title"
										placeholder="The film's name"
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
									label="Description"
									error={showError("description")}
									isValid={showValid("description")}
									showValid
									hint="At least 10 characters"
								>
									<Textarea
										id="description"
										placeholder="Film synopsis"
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

						<FormSection icon={Sparkles} title="Catalog" description="Year, duration and price">
							<div className="grid gap-4 sm:grid-cols-3">
								<FormField id="year" label="Year" error={showError("year")} isValid={showValid("year")} showValid>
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
									label="Duration (min)"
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
									label="Price USD"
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

						<FormSection icon={Tag} title="Tags" description="Comma separated (optional)">
							<FormField id="tags" label="Tags" hint="E.g. action, drama, thriller">
								<Input
									id="tags"
									placeholder="action, drama, thriller"
									value={form.tags}
									onChange={(e) => updateField("tags", e.target.value)}
									disabled={isBusy}
									className="bg-background/50"
								/>
							</FormField>
						</FormSection>

						<FormSection icon={ImageIcon} title="Poster" description="Cover image URL">
							<FormField
								id="posterUrl"
								label="Poster URL"
								error={showError("posterUrl")}
								isValid={showValid("posterUrl")}
								showValid
								hint="Must start with http:// or https://"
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

						<FormSection icon={Upload} title="Source video" description="Master file to transform into HLS">
							<div id="video-dropzone">
								<FormField
									id="video"
									label="Video file"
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
							<p className="text-sm font-medium text-destructive">Something went wrong</p>
							<p className="mt-0.5 text-sm text-destructive/80">{errorMessage}</p>
						</div>
					</div>
				)}

				{isSuccess && (
					<div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
						<CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
						<div>
							<p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
								Film registered and video uploaded
							</p>
							<p className="mt-0.5 text-sm text-emerald-600/80 dark:text-emerald-400/80">
								The file is on S3 and the transcoding pipeline can start.
							</p>
						</div>
					</div>
				)}

				<div className="flex flex-col items-end gap-2">
					{!canSubmit && !isBusy && !isSuccess && missingItems.length > 0 && submitAttempted && (
						<p className="text-xs text-muted-foreground">Missing: {missingItems.join(", ")}</p>
					)}
					<div className="flex justify-end gap-3">
						{isSuccess ? (
							<Button type="button" variant="outline" size="lg" onClick={resetUpload}>
								Add another film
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
									Cancel
								</Button>
								<Button
									type="button"
									size="lg"
									onClick={handleUpload}
									disabled={isBusy}
									className={cn("min-w-40 disabled:opacity-40", isBusy && "min-w-44")}
								>
									{phase === "registering" ? (
										<>
											<Loader2 className="animate-spin" />
											Registering…
										</>
									) : phase === "uploading" ? (
										<>
											<Loader2 className="animate-spin" />
											Uploading {progress}%
										</>
									) : (
										<>
											<Upload />
											Publish film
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
