"use client";

import { useMemo, useState } from "react";
import { Loader2, MoreHorizontal, Search, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAsyncData } from "@/hooks/useAsyncData";
import { ApiError, assignRole, createUser, deleteUser, getRoles, getUsers, removeRole } from "@/lib/api";
import type { AdminUser } from "@/lib/types";

function RoleBadges({ user }: { user: AdminUser }) {
	if (user.roles.length === 0) {
		return <span className="text-xs text-muted-foreground">No roles</span>;
	}
	return (
		<div className="flex flex-wrap gap-1.5">
			{user.roles.map((role) => (
				<Badge key={role.id} variant={role.role === "admin" ? "default" : "secondary"}>
					{role.role === "admin" && <ShieldCheck />}
					{role.name}
				</Badge>
			))}
		</div>
	);
}

function CreateUserDialog({
	open,
	onOpenChange,
	onCreated,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onCreated: () => void;
}) {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setSubmitting(true);
		try {
			await createUser({ email, password });
			toast.success(`User ${email} created`);
			setEmail("");
			setPassword("");
			onOpenChange(false);
			onCreated();
		} catch (err) {
			toast.error(err instanceof ApiError ? err.message : "Could not create user");
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>New user</DialogTitle>
					<DialogDescription>The user is registered without roles: assign them from the table.</DialogDescription>
				</DialogHeader>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="new-user-email">Email</Label>
						<Input
							id="new-user-email"
							type="email"
							required
							placeholder="name@example.com"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							disabled={submitting}
							className="bg-background/50"
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="new-user-password">Password</Label>
						<Input
							id="new-user-password"
							type="password"
							required
							minLength={6}
							placeholder="At least 6 characters"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							disabled={submitting}
							className="bg-background/50"
						/>
					</div>
					<DialogFooter showCloseButton className="mt-2">
						<Button type="submit" disabled={submitting}>
							{submitting ? <Loader2 className="animate-spin" /> : <UserPlus />}
							Create user
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}

export default function UsersPage() {
	const users = useAsyncData(getUsers);
	const roles = useAsyncData(getRoles);
	const [search, setSearch] = useState("");
	const [createOpen, setCreateOpen] = useState(false);
	const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
	const [deleting, setDeleting] = useState(false);
	const [pendingRoleUser, setPendingRoleUser] = useState<string | null>(null);

	const filtered = useMemo(() => {
		const query = search.trim().toLowerCase();
		const list = users.data ?? [];
		return query ? list.filter((u) => u.email.toLowerCase().includes(query)) : list;
	}, [users.data, search]);

	const replaceUser = (updated: AdminUser) => {
		users.setData((prev) => prev?.map((u) => (u.id === updated.id ? updated : u)) ?? prev);
	};

	const toggleRole = async (user: AdminUser, roleId: string, hasRole: boolean) => {
		setPendingRoleUser(user.id);
		try {
			const updated = hasRole ? await removeRole(user.id, roleId) : await assignRole(user.id, roleId);
			replaceUser(updated);
			toast.success(`Roles updated for ${user.email}`);
		} catch (err) {
			toast.error(err instanceof ApiError ? err.message : "Could not update role");
		} finally {
			setPendingRoleUser(null);
		}
	};

	const handleDelete = async () => {
		if (!userToDelete) return;
		setDeleting(true);
		try {
			await deleteUser(userToDelete.id);
			users.setData((prev) => prev?.filter((u) => u.id !== userToDelete.id) ?? prev);
			toast.success(`User ${userToDelete.email} deleted`);
			setUserToDelete(null);
		} catch (err) {
			toast.error(err instanceof ApiError ? err.message : "Delete failed");
		} finally {
			setDeleting(false);
		}
	};

	return (
		<>
			<PageHeader
				eyebrow="Access"
				title="Users"
				description="Manage platform accounts and the roles assigned to each of them."
				actions={
					<Button onClick={() => setCreateOpen(true)}>
						<UserPlus />
						New user
					</Button>
				}
			/>

			<div className="mb-6 max-w-md">
				<div className="relative">
					<Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
					<Input
						placeholder="Search by email…"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						className="h-10 bg-background/50 pl-10"
					/>
				</div>
			</div>

			<div className="overflow-hidden rounded-2xl border border-border/60 bg-card/60 shadow-xl shadow-black/10 backdrop-blur-sm">
				{users.isLoading ? (
					<div className="space-y-3 p-6">
						{Array.from({ length: 5 }).map((_, i) => (
							<Skeleton key={i} className="h-12 rounded-lg" />
						))}
					</div>
				) : users.error ? (
					<p className="p-6 text-sm text-destructive">{users.error}</p>
				) : (
					<Table>
						<TableHeader>
							<TableRow className="hover:bg-transparent">
								<TableHead className="pl-6">User</TableHead>
								<TableHead>Roles</TableHead>
								<TableHead className="w-16 pr-6 text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{filtered.length === 0 ? (
								<TableRow>
									<TableCell colSpan={3} className="py-12 text-center text-sm text-muted-foreground">
										No users match your search.
									</TableCell>
								</TableRow>
							) : (
								filtered.map((user) => (
									<TableRow key={user.id}>
										<TableCell className="py-3 pl-6">
											<div className="flex items-center gap-3">
												<Avatar className="size-8">
													<AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
														{user.email.slice(0, 2).toUpperCase()}
													</AvatarFallback>
												</Avatar>
												<div>
													<p className="text-sm font-medium">{user.email}</p>
													<p className="font-mono text-[10px] text-muted-foreground">{user.id}</p>
												</div>
											</div>
										</TableCell>
										<TableCell>
											<RoleBadges user={user} />
										</TableCell>
										<TableCell className="pr-6 text-right">
											<DropdownMenu>
												<DropdownMenuTrigger asChild>
													<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${user.email}`}>
														{pendingRoleUser === user.id ? (
															<Loader2 className="size-4 animate-spin" />
														) : (
															<MoreHorizontal className="size-4" />
														)}
													</Button>
												</DropdownMenuTrigger>
												<DropdownMenuContent align="end" className="w-56">
													<DropdownMenuLabel>Roles</DropdownMenuLabel>
													{(roles.data ?? []).map((role) => {
														const hasRole = user.roles.some((r) => r.id === role.id);
														return (
															<DropdownMenuCheckboxItem
																key={role.id}
																checked={hasRole}
																disabled={pendingRoleUser === user.id}
																onSelect={(e) => e.preventDefault()}
																onCheckedChange={() => toggleRole(user, role.id, hasRole)}
															>
																{role.name}
															</DropdownMenuCheckboxItem>
														);
													})}
													<DropdownMenuSeparator />
													<DropdownMenuItem variant="destructive" onClick={() => setUserToDelete(user)}>
														<Trash2 />
														Delete user
													</DropdownMenuItem>
												</DropdownMenuContent>
											</DropdownMenu>
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				)}
			</div>

			<CreateUserDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={users.reload} />

			<Dialog open={Boolean(userToDelete)} onOpenChange={(open) => !open && setUserToDelete(null)}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Delete this user?</DialogTitle>
						<DialogDescription>
							{userToDelete?.email} will lose access to the platform. This action cannot be undone.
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
		</>
	);
}
