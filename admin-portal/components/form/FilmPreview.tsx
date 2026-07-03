"use client";

import { Clock, DollarSign, Film, ImageIcon } from "lucide-react";
import { parseTagsInput } from "@/lib/validation";
import { cn } from "@/lib/utils";

type FilmPreviewProps = {
	title: string;
	description: string;
	year: string;
	durationMinutes: string;
	tags: string;
	priceUsd: string;
	posterUrl: string;
	videoFileName?: string | null;
	className?: string;
};

export default function FilmPreview({
	title,
	description,
	year,
	durationMinutes,
	tags,
	priceUsd,
	posterUrl,
	videoFileName,
	className,
}: FilmPreviewProps) {
	const tagList = parseTagsInput(tags);
	const hasPoster = posterUrl.trim().length > 0;

	let posterValid = false;
	try {
		if (hasPoster) {
			new URL(posterUrl);
			posterValid = true;
		}
	} catch {
		posterValid = false;
	}

	const displayTitle = title.trim() || "Titolo del film";
	const displayYear = year.trim() || "—";
	const displayDuration = durationMinutes.trim() ? `${durationMinutes} min` : "—";
	const displayPrice = priceUsd.trim() ? `$${Number(priceUsd).toFixed(2)}` : "—";

	return (
		<div className={cn("flex flex-col gap-4", className)}>
			<div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-2xl shadow-black/20">
				<div className="relative aspect-[2/3] w-full bg-muted/40">
					{posterValid ? (
						// eslint-disable-next-line @next/next/no-img-element
						<img
							src={posterUrl}
							alt="Anteprima poster"
							className="size-full object-cover"
							onError={(e) => {
								e.currentTarget.style.display = "none";
							}}
						/>
					) : (
						<div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
							<ImageIcon className="size-10 opacity-40" />
							<span className="text-xs">Anteprima poster</span>
						</div>
					)}
					{videoFileName && (
						<div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 rounded-lg bg-black/70 px-3 py-2 text-xs text-white backdrop-blur-sm">
							<Film className="size-3.5 shrink-0 text-primary" />
							<span className="truncate">{videoFileName}</span>
						</div>
					)}
				</div>

				<div className="space-y-3 p-4">
					<div>
						<h3 className="text-lg font-semibold leading-tight tracking-tight">{displayTitle}</h3>
						<p className="mt-0.5 text-sm text-muted-foreground">{displayYear}</p>
					</div>

					{description.trim() ? (
						<p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
					) : (
						<p className="text-sm italic text-muted-foreground/60">La sinossi apparirà qui…</p>
					)}

					<div className="flex flex-wrap gap-2">
						{tagList.length > 0 ? (
							tagList.map((tag) => (
								<span
									key={tag}
									className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent-foreground"
								>
									{tag}
								</span>
							))
						) : (
							<span className="text-xs text-muted-foreground/60">Nessun tag</span>
						)}
					</div>

					<div className="flex items-center justify-between border-t border-border/60 pt-3 text-sm">
						<span className="flex items-center gap-1.5 text-muted-foreground">
							<Clock className="size-3.5" />
							{displayDuration}
						</span>
						<span className="flex items-center gap-1.5 font-semibold text-primary">
							<DollarSign className="size-3.5" />
							{displayPrice}
						</span>
					</div>
				</div>
			</div>

			<p className="text-center text-xs text-muted-foreground">Anteprima di come apparirà nel catalogo</p>
		</div>
	);
}
