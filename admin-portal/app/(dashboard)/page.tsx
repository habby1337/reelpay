"use client";

import Link from "next/link";
import { ArrowRight, Clapperboard, DollarSign, ShieldCheck, Users } from "lucide-react";
import FilmPosterCard from "@/components/films/FilmPosterCard";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getFilms, getUsers } from "@/lib/api";
import { formatPrice } from "@/lib/films";

function StatCard({
	icon: Icon,
	label,
	value,
	detail,
	isLoading,
}: {
	icon: React.ElementType;
	label: string;
	value: string;
	detail: string;
	isLoading: boolean;
}) {
	return (
		<div className="rounded-2xl border border-border/60 bg-card/60 p-5 shadow-lg shadow-black/10 backdrop-blur-sm">
			<div className="flex items-center gap-3">
				<div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
					<Icon className="size-4" />
				</div>
				<p className="text-sm text-muted-foreground">{label}</p>
			</div>
			{isLoading ? (
				<Skeleton className="mt-4 h-8 w-20" />
			) : (
				<p className="mt-4 text-3xl font-bold tracking-tight">{value}</p>
			)}
			<p className="mt-1 text-xs text-muted-foreground">{detail}</p>
		</div>
	);
}

export default function DashboardPage() {
	const films = useAsyncData(getFilms);
	const users = useAsyncData(getUsers);

	const filmList = films.data ?? [];
	const catalogValue = filmList.reduce((sum, f) => sum + f.priceUsd, 0);
	const adminCount = (users.data ?? []).filter((u) => u.roles.some((r) => r.role === "admin")).length;
	const recentFilms = [...filmList].slice(-4).reverse();

	return (
		<>
			<PageHeader
				eyebrow="Overview"
				title="Dashboard"
				description="The state of your catalog and platform users, at a glance."
			/>

			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<StatCard
					icon={Clapperboard}
					label="Films in catalog"
					value={String(filmList.length)}
					detail="Published titles"
					isLoading={films.isLoading}
				/>
				<StatCard
					icon={DollarSign}
					label="Catalog value"
					value={formatPrice(catalogValue)}
					detail="Sum of listing prices"
					isLoading={films.isLoading}
				/>
				<StatCard
					icon={Users}
					label="Registered users"
					value={String(users.data?.length ?? 0)}
					detail="Active accounts"
					isLoading={users.isLoading}
				/>
				<StatCard
					icon={ShieldCheck}
					label="Administrators"
					value={String(adminCount)}
					detail="Users with the admin role"
					isLoading={users.isLoading}
				/>
			</div>

			<section className="mt-12">
				<div className="mb-5 flex items-center justify-between">
					<div>
						<h2 className="text-xl font-semibold tracking-tight">Recently added</h2>
						<p className="mt-1 text-sm text-muted-foreground">The latest titles in your catalog</p>
					</div>
					<Button asChild variant="ghost" size="sm">
						<Link href="/films">
							Browse catalog
							<ArrowRight />
						</Link>
					</Button>
				</div>

				{films.isLoading ? (
					<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
						{Array.from({ length: 4 }).map((_, i) => (
							<Skeleton key={i} className="aspect-[2/3] rounded-2xl" />
						))}
					</div>
				) : films.error ? (
					<p className="text-sm text-destructive">{films.error}</p>
				) : (
					<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
						{recentFilms.map((film) => (
							<FilmPosterCard key={film.id} film={film} />
						))}
					</div>
				)}
			</section>
		</>
	);
}
