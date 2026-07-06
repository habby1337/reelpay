"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Film, Plus, Search } from "lucide-react";
import FilmPosterCard from "@/components/films/FilmPosterCard";
import PageHeader from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getFilms } from "@/lib/api";
import { cn } from "@/lib/utils";

export default function FilmsPage() {
	const { data, isLoading, error } = useAsyncData(getFilms);
	const [search, setSearch] = useState("");
	const [activeTag, setActiveTag] = useState<string | null>(null);

	const films = useMemo(() => data ?? [], [data]);

	const allTags = useMemo(() => [...new Set(films.flatMap((f) => f.tags))].sort(), [films]);

	const filtered = useMemo(() => {
		const query = search.trim().toLowerCase();
		return films.filter((film) => {
			if (activeTag && !film.tags.includes(activeTag)) return false;
			if (!query) return true;
			return film.title.toLowerCase().includes(query) || film.description.toLowerCase().includes(query);
		});
	}, [films, search, activeTag]);

	return (
		<>
			<PageHeader
				eyebrow="Catalog"
				title="Films"
				description="Search, filter and edit the titles published on the platform."
				actions={
					<Button asChild>
						<Link href="/films/new">
							<Plus />
							New film
						</Link>
					</Button>
				}
			/>

			<div className="mb-6 space-y-4">
				<div className="relative max-w-md">
					<Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
					<Input
						placeholder="Search by title or description…"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						className="h-10 bg-background/50 pl-10"
					/>
				</div>

				{allTags.length > 0 && (
					<div className="flex flex-wrap gap-2">
						<button type="button" onClick={() => setActiveTag(null)}>
							<Badge variant={activeTag === null ? "default" : "outline"} className="cursor-pointer">
								All
							</Badge>
						</button>
						{allTags.map((tag) => (
							<button key={tag} type="button" onClick={() => setActiveTag(activeTag === tag ? null : tag)}>
								<Badge variant={activeTag === tag ? "default" : "outline"} className="cursor-pointer">
									{tag}
								</Badge>
							</button>
						))}
					</div>
				)}
			</div>

			{isLoading ? (
				<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
					{Array.from({ length: 8 }).map((_, i) => (
						<Skeleton key={i} className="aspect-[2/3] rounded-2xl" />
					))}
				</div>
			) : error ? (
				<p className="text-sm text-destructive">{error}</p>
			) : filtered.length === 0 ? (
				<div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 py-20 text-center">
					<div className="flex size-12 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground">
						<Film className="size-6" />
					</div>
					<p className="mt-4 font-medium">No films found</p>
					<p className={cn("mt-1 text-sm text-muted-foreground", films.length === 0 && "max-w-xs")}>
						{films.length === 0
							? "The catalog is empty: upload your first film to get started."
							: "Try adjusting the filters or the search text."}
					</p>
					{films.length === 0 && (
						<Button asChild className="mt-6">
							<Link href="/films/new">
								<Plus />
								Upload a film
							</Link>
						</Button>
					)}
				</div>
			) : (
				<>
					<p className="mb-4 text-sm text-muted-foreground">
						{filtered.length} {filtered.length === 1 ? "title" : "titles"}
						{activeTag && (
							<>
								{" "}
								tagged <span className="font-medium text-foreground">{activeTag}</span>
							</>
						)}
					</p>
					<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
						{filtered.map((film) => (
							<FilmPosterCard key={film.id} film={film} />
						))}
					</div>
				</>
			)}
		</>
	);
}
