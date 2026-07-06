"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, DollarSign, Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import FilmPreview from "@/components/form/FilmPreview";
import FormField from "@/components/form/FormField";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAsyncData } from "@/hooks/useAsyncData";
import { ApiError, deleteFilm, getFilm, updateFilm } from "@/lib/api";
import { filmToFormFields, formFieldsToUpdatePayload } from "@/lib/films";
import { type FilmFormField, type FilmFormFields, validateFilmField } from "@/lib/validation";

function EditSkeleton() {
	return (
		<div className="grid gap-8 lg:grid-cols-5 lg:gap-10">
			<div className="space-y-4 lg:col-span-3">
				<Skeleton className="h-96 rounded-2xl" />
			</div>
			<div className="lg:col-span-2">
				<Skeleton className="aspect-[2/3] rounded-2xl" />
			</div>
		</div>
	);
}

function FilmEditForm({ filmId, initialFields }: { filmId: string; initialFields: FilmFormFields }) {
	const router = useRouter();
	const [form, setForm] = useState(initialFields);
	const [touched, setTouched] = useState<Partial<Record<FilmFormField, boolean>>>({});
	const [saving, setSaving] = useState(false);
	const [deleting, setDeleting] = useState(false);

	const errorFor = (field: FilmFormField) => (touched[field] ? validateFilmField(field, form[field]) : undefined);

	const updateField = (field: FilmFormField, value: string) => {
		setForm((prev) => ({ ...prev, [field]: value }));
	};

	const touch = (field: FilmFormField) => setTouched((prev) => ({ ...prev, [field]: true }));

	const hasErrors = (Object.keys(form) as FilmFormField[]).some((field) => validateFilmField(field, form[field]));

	const handleSave = async () => {
		setTouched({
			title: true,
			description: true,
			year: true,
			durationMinutes: true,
			tags: true,
			priceUsd: true,
			posterUrl: true,
		});
		if (hasErrors) return;

		setSaving(true);
		try {
			await updateFilm(filmId, formFieldsToUpdatePayload(form));
			toast.success("Film updated");
			router.push("/films");
		} catch (err) {
			toast.error(err instanceof ApiError ? err.message : "Save failed");
			setSaving(false);
		}
	};

	const handleDelete = async () => {
		setDeleting(true);
		try {
			await deleteFilm(filmId);
			toast.success("Film removed from the catalog");
			router.push("/films");
		} catch (err) {
			toast.error(err instanceof ApiError ? err.message : "Delete failed");
			setDeleting(false);
		}
	};

	const isBusy = saving || deleting;

	return (
		<div className="grid gap-8 lg:grid-cols-5 lg:gap-10">
			<div className="space-y-6 lg:col-span-3">
				<div className="space-y-5 rounded-2xl border border-border/60 bg-card/60 p-6 shadow-xl shadow-black/10 backdrop-blur-sm sm:p-8">
					<FormField id="title" label="Title" error={errorFor("title")}>
						<Input
							id="title"
							value={form.title}
							onChange={(e) => updateField("title", e.target.value)}
							onBlur={() => touch("title")}
							disabled={isBusy}
							aria-invalid={Boolean(errorFor("title"))}
							className="h-10 bg-background/50"
						/>
					</FormField>

					<FormField id="description" label="Description" error={errorFor("description")} hint="At least 10 characters">
						<Textarea
							id="description"
							rows={4}
							value={form.description}
							onChange={(e) => updateField("description", e.target.value)}
							onBlur={() => touch("description")}
							disabled={isBusy}
							aria-invalid={Boolean(errorFor("description"))}
							className="resize-none bg-background/50"
						/>
					</FormField>

					<div className="grid gap-4 sm:grid-cols-3">
						<FormField id="year" label="Year" error={errorFor("year")}>
							<Input
								id="year"
								type="number"
								value={form.year}
								onChange={(e) => updateField("year", e.target.value)}
								onBlur={() => touch("year")}
								disabled={isBusy}
								aria-invalid={Boolean(errorFor("year"))}
								className="bg-background/50"
							/>
						</FormField>

						<FormField id="durationMinutes" label="Duration (min)" error={errorFor("durationMinutes")}>
							<Input
								id="durationMinutes"
								type="number"
								value={form.durationMinutes}
								onChange={(e) => updateField("durationMinutes", e.target.value)}
								onBlur={() => touch("durationMinutes")}
								disabled={isBusy}
								aria-invalid={Boolean(errorFor("durationMinutes"))}
								className="bg-background/50"
							/>
						</FormField>

						<FormField id="priceUsd" label="Price USD" error={errorFor("priceUsd")}>
							<div className="relative">
								<DollarSign className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
								<Input
									id="priceUsd"
									type="number"
									step="0.01"
									value={form.priceUsd}
									onChange={(e) => updateField("priceUsd", e.target.value)}
									onBlur={() => touch("priceUsd")}
									disabled={isBusy}
									aria-invalid={Boolean(errorFor("priceUsd"))}
									className="bg-background/50 pl-8"
								/>
							</div>
						</FormField>
					</div>

					<FormField id="tags" label="Tags" hint="Comma separated">
						<Input
							id="tags"
							value={form.tags}
							onChange={(e) => updateField("tags", e.target.value)}
							disabled={isBusy}
							className="bg-background/50"
						/>
					</FormField>

					<FormField id="posterUrl" label="Poster URL" error={errorFor("posterUrl")}>
						<Input
							id="posterUrl"
							type="url"
							value={form.posterUrl}
							onChange={(e) => updateField("posterUrl", e.target.value)}
							onBlur={() => touch("posterUrl")}
							disabled={isBusy}
							aria-invalid={Boolean(errorFor("posterUrl"))}
							className="bg-background/50"
						/>
					</FormField>
				</div>

				<div className="flex items-center justify-between gap-3">
					<Dialog>
						<DialogTrigger asChild>
							<Button variant="destructive" disabled={isBusy}>
								<Trash2 />
								Delete
							</Button>
						</DialogTrigger>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Delete this film?</DialogTitle>
								<DialogDescription>
									&ldquo;{form.title}&rdquo; will be removed from the catalog. This action cannot be undone.
								</DialogDescription>
							</DialogHeader>
							<DialogFooter showCloseButton>
								<Button variant="destructive" onClick={handleDelete} disabled={deleting}>
									{deleting ? <Loader2 className="animate-spin" /> : <Trash2 />}
									Delete permanently
								</Button>
							</DialogFooter>
						</DialogContent>
					</Dialog>

					<div className="flex gap-3">
						<Button asChild variant="ghost" disabled={isBusy}>
							<Link href="/films">Cancel</Link>
						</Button>
						<Button onClick={handleSave} disabled={isBusy} className="min-w-36">
							{saving ? (
								<>
									<Loader2 className="animate-spin" />
									Saving…
								</>
							) : (
								<>
									<Save />
									Save changes
								</>
							)}
						</Button>
					</div>
				</div>
			</div>

			<div className="lg:col-span-2">
				<div className="sticky top-24">
					<FilmPreview {...form} />
				</div>
			</div>
		</div>
	);
}

export default function EditFilmPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = use(params);
	const { data: film, isLoading, error } = useAsyncData(() => getFilm(id));

	return (
		<>
			<div className="mb-6">
				<Button asChild variant="ghost" size="sm">
					<Link href="/films">
						<ArrowLeft />
						Catalog
					</Link>
				</Button>
			</div>

			<PageHeader
				eyebrow="Catalog"
				title={film ? film.title : "Edit film"}
				description="Update the title's metadata. The source video cannot be replaced from here."
			/>

			{isLoading ? (
				<EditSkeleton />
			) : error ? (
				<p className="text-sm text-destructive">{error}</p>
			) : film ? (
				<FilmEditForm filmId={film.id} initialFields={filmToFormFields(film)} />
			) : null}
		</>
	);
}
