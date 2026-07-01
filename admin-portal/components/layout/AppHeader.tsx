import { Film } from "lucide-react";
import Link from "next/link";

export default function AppHeader() {
	return (
		<header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
			<div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
				<Link href="/" className="flex items-center gap-2 font-medium">
					<div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
						<Film className="size-4" />
					</div>
					<span>Video Streaming Admin</span>
				</Link>
				<nav className="flex items-center gap-4 text-sm text-muted-foreground">
					<span className="hidden sm:inline">Gestione catalogo</span>
				</nav>
			</div>
		</header>
	);
}
