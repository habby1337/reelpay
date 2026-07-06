"use client";

import Link from "next/link";
import { Clock, ImageIcon, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDuration, formatPrice } from "@/lib/films";
import type { Film } from "@/lib/types";
import { cn } from "@/lib/utils";

type FilmPosterCardProps = {
	film: Film;
	className?: string;
};

export default function FilmPosterCard({ film, className }: FilmPosterCardProps) {
	return (
		<Link
			href={`/films/${film.id}`}
			className={cn(
				"group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/50 hover:bg-card/90",
				className,
			)}
		>
			<div className="relative aspect-[2/3] w-full bg-muted">
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={film.posterUrl}
					alt={film.title}
					loading="lazy"
					className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
					onError={(e) => {
						e.currentTarget.style.display = "none";
					}}
				/>
				<div className="absolute inset-0 flex items-center justify-center text-muted-foreground/30">
					<ImageIcon className="size-10" />
				</div>

				<div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
					<span className="flex items-center gap-1 rounded-md bg-background/90 px-2 py-1 text-[11px] font-medium backdrop-blur-sm">
						<Pencil className="size-3" />
						Edit
					</span>
				</div>
			</div>

			<div className="flex flex-1 flex-col gap-2 p-3">
				<h3 className="line-clamp-1 text-sm font-semibold leading-tight">{film.title}</h3>
				<div className="flex items-center gap-2 text-xs text-muted-foreground">
					<span>{film.year}</span>
					<span aria-hidden>·</span>
					<span className="flex items-center gap-1">
						<Clock className="size-3" />
						{formatDuration(film.durationMinutes)}
					</span>
					<span aria-hidden>·</span>
					<span className="font-medium text-primary">{formatPrice(film.priceUsd)}</span>
				</div>
				{film.tags.length > 0 && (
					<div className="mt-auto flex flex-wrap gap-1">
						{film.tags.slice(0, 2).map((tag) => (
							<Badge key={tag} variant="secondary" className="text-[10px]">
								{tag}
							</Badge>
						))}
					</div>
				)}
			</div>
		</Link>
	);
}
