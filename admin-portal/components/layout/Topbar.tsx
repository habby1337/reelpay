"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, Film, LayoutDashboard, LogOut, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const MOBILE_NAV = [
	{ href: "/", label: "Dashboard", icon: LayoutDashboard },
	{ href: "/films", label: "Catalog", icon: Film },
	{ href: "/users", label: "Users", icon: Users },
	{ href: "/roles", label: "Roles", icon: ShieldCheck },
];

export default function Topbar() {
	const pathname = usePathname();
	const { user, logout } = useAuth();
	const initials = user?.email.slice(0, 2).toUpperCase() ?? "??";

	return (
		<header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl sm:px-6 lg:hidden">
			<Link href="/" className="flex items-center gap-2.5">
				<div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
					<Clapperboard className="size-4" />
				</div>
				<span className="text-sm font-semibold tracking-tight">ReelPay</span>
			</Link>

			<nav className="flex items-center gap-1">
				{MOBILE_NAV.map(({ href, label, icon: Icon }) => {
					const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
					return (
						<Link
							key={href}
							href={href}
							aria-label={label}
							className={cn(
								"rounded-lg p-2 transition-colors",
								active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground",
							)}
						>
							<Icon className="size-4" />
						</Link>
					);
				})}

				<DropdownMenu>
					<DropdownMenuTrigger className="ml-1 outline-none">
						<Avatar className="size-8">
							<AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">{initials}</AvatarFallback>
						</Avatar>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" className="w-52">
						<DropdownMenuLabel className="truncate">{user?.email}</DropdownMenuLabel>
						<DropdownMenuSeparator />
						<DropdownMenuItem variant="destructive" onClick={logout}>
							<LogOut />
							Sign out
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</nav>
		</header>
	);
}
