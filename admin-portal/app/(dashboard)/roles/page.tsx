"use client";

import { ShieldCheck, User as UserIcon } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getRoles, getUsers } from "@/lib/api";
import type { Role } from "@/lib/types";

const ROLE_DESCRIPTIONS: Record<Role["role"], string> = {
	admin: "Full console access: catalog, uploads, users and roles.",
	user: "Streaming access: can purchase and play films from the catalog.",
};

export default function RolesPage() {
	const roles = useAsyncData(getRoles);
	const users = useAsyncData(getUsers);

	const membersOf = (roleId: string) => (users.data ?? []).filter((u) => u.roles.some((r) => r.id === roleId));

	return (
		<>
			<PageHeader
				eyebrow="Access"
				title="Roles"
				description="The roles available on the platform and the users they are assigned to. Assignments are managed from the Users page."
			/>

			{roles.isLoading ? (
				<div className="grid gap-4 lg:grid-cols-2">
					{Array.from({ length: 2 }).map((_, i) => (
						<Skeleton key={i} className="h-56 rounded-2xl" />
					))}
				</div>
			) : roles.error ? (
				<p className="text-sm text-destructive">{roles.error}</p>
			) : (
				<div className="grid gap-4 lg:grid-cols-2">
					{(roles.data ?? []).map((role) => {
						const members = membersOf(role.id);
						const isAdmin = role.role === "admin";
						const Icon = isAdmin ? ShieldCheck : UserIcon;

						return (
							<div
								key={role.id}
								className="rounded-2xl border border-border/60 bg-card/60 p-6 shadow-xl shadow-black/10 backdrop-blur-sm"
							>
								<div className="flex items-start justify-between gap-3">
									<div className="flex items-center gap-3">
										<div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
											<Icon className="size-5" />
										</div>
										<div>
											<h2 className="font-semibold tracking-tight">{role.name}</h2>
											<p className="font-mono text-[10px] text-muted-foreground">{role.id}</p>
										</div>
									</div>
									<Badge variant={isAdmin ? "default" : "secondary"}>{role.role}</Badge>
								</div>

								<p className="mt-4 text-sm text-muted-foreground">{ROLE_DESCRIPTIONS[role.role]}</p>

								<div className="mt-5 border-t border-border/60 pt-4">
									<p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
										{users.isLoading ? "Members" : `${members.length} ${members.length === 1 ? "member" : "members"}`}
									</p>
									{users.isLoading ? (
										<Skeleton className="h-8 w-40 rounded-lg" />
									) : members.length === 0 ? (
										<p className="text-sm italic text-muted-foreground/60">No users with this role</p>
									) : (
										<div className="flex flex-wrap gap-2">
											{members.map((member) => (
												<div
													key={member.id}
													className="flex items-center gap-2 rounded-full border border-border/60 bg-background/40 py-1 pl-1 pr-3"
												>
													<Avatar className="size-6">
														<AvatarFallback className="bg-primary/15 text-[10px] font-semibold text-primary">
															{member.email.slice(0, 2).toUpperCase()}
														</AvatarFallback>
													</Avatar>
													<span className="text-xs">{member.email}</span>
												</div>
											))}
										</div>
									)}
								</div>
							</div>
						);
					})}
				</div>
			)}
		</>
	);
}
