"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, Film, LayoutDashboard, LogOut, Plus, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
	{ href: "/", label: "Dashboard", icon: LayoutDashboard },
	{ href: "/films", label: "Catalog", icon: Film },
	{ href: "/users", label: "Users", icon: Users },
	{ href: "/roles", label: "Roles", icon: ShieldCheck },
];

function isActive(pathname: string, href: string): boolean {
	if (href === "/") return pathname === "/";
	return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Sidebar() {
	const pathname = usePathname();
	const { user, logout } = useAuth();
	const initials = user?.email.slice(0, 2).toUpperCase() ?? "??";

	return (
		<aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border/60 bg-sidebar/80 backdrop-blur-xl lg:flex">
			<Link href="/" className="group flex h-16 items-center gap-3 border-b border-border/60 px-5">
				<div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-transform group-hover:scale-105">
					<Clapperboard className="size-4" />
				</div>
				<div className="flex flex-col">
					<span className="text-sm font-semibold leading-tight tracking-tight">ReelPay</span>
					<span className="text-xs text-muted-foreground">Admin Console</span>
				</div>
			</Link>

			<div className="p-3">
				<Button asChild className="w-full">
					<Link href="/films/new">
						<Plus />
						New film
					</Link>
				</Button>
			</div>

			<nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
				{NAV_ITEMS.map(({ href, label, icon: Icon }) => {
					const active = isActive(pathname, href);
					return (
						<Link
							key={href}
							href={href}
							className={cn(
								"flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
								active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
							)}
						>
							<Icon className="size-4 shrink-0" />
							{label}
						</Link>
					);
				})}
			</nav>

			<div className="border-t border-border/60 p-3">
				<div className="flex items-center gap-3 rounded-lg px-2 py-2">
					<Avatar className="size-8">
						<AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">{initials}</AvatarFallback>
					</Avatar>
					<div className="min-w-0 flex-1">
						<p className="truncate text-xs font-medium">{user?.email}</p>
						<p className="text-[10px] uppercase tracking-wider text-muted-foreground">
							{user?.roles.includes("admin") ? "Administrator" : "User"}
						</p>
					</div>
					<Button
						variant="ghost"
						size="icon-sm"
						onClick={logout}
						aria-label="Sign out"
						className="shrink-0 text-muted-foreground hover:text-destructive"
					>
						<LogOut className="size-4" />
					</Button>
				</div>
			</div>
		</aside>
	);
}
