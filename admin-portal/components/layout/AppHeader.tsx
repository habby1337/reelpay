import { Clapperboard, Plus } from "lucide-react";
import Link from "next/link";

export default function AppHeader() {
	return (
		<header className="sticky top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-xl">
			<div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
				<Link href="/" className="group flex items-center gap-3">
					<div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20 transition-transform group-hover:scale-105">
						<Clapperboard className="size-4" />
					</div>
					<div className="flex flex-col">
						<span className="text-sm font-semibold leading-tight tracking-tight">ReelPay</span>
						<span className="text-xs text-muted-foreground">Admin Console</span>
					</div>
				</Link>

				<nav className="flex items-center gap-2">
					<Link
						href="/"
						className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary"
					>
						<Plus className="size-3.5" />
						Nuovo film
					</Link>
				</nav>
			</div>
		</header>
	);
}
