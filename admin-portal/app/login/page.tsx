"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clapperboard, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api";
import { MOCKS_ENABLED } from "@/lib/mocks";

export default function LoginPage() {
	const router = useRouter();
	const { user, isLoading, login } = useAuth();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		if (!isLoading && user) router.replace("/");
	}, [isLoading, user, router]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError("");
		setSubmitting(true);
		try {
			await login(email, password);
			router.replace("/");
		} catch (err) {
			setError(err instanceof ApiError ? err.message : "Sign in failed, please try again");
			setSubmitting(false);
		}
	};

	return (
		<main className="flex min-h-screen">
			<div className="relative hidden flex-1 overflow-hidden bg-card lg:block">
				<div className="absolute inset-0 grid grid-cols-4 gap-3 p-8 opacity-40 [transform:rotate(-4deg)_scale(1.15)]">
					{Array.from({ length: 16 }).map((_, i) => (
						<div key={i} className="aspect-[2/3] rounded-lg border border-border bg-muted" />
					))}
				</div>
				<div className="absolute inset-0 bg-background/80" />
				<div className="relative flex h-full flex-col justify-end p-12">
					<div className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
						<Clapperboard className="size-5" />
					</div>
					<h2 className="mt-6 max-w-md text-3xl font-bold leading-tight">Your catalog, under control.</h2>
					<p className="mt-3 max-w-sm text-muted-foreground">
						Manage films, uploads, users and roles from one console built for streaming.
					</p>
				</div>
			</div>

			<div className="flex w-full items-center justify-center px-4 py-12 lg:w-[440px] lg:shrink-0 lg:border-l lg:border-border">
				<div className="w-full max-w-sm">
					<div className="mb-10 flex items-center gap-3">
						<div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
							<Clapperboard className="size-5" />
						</div>
						<div>
							<p className="text-base font-semibold leading-tight">ReelPay</p>
							<p className="text-xs text-muted-foreground">Admin Console</p>
						</div>
					</div>

					<h1 className="text-2xl font-bold">Welcome back</h1>
					<p className="mt-2 text-sm text-muted-foreground">Sign in with your administrator credentials.</p>

					<form onSubmit={handleSubmit} className="mt-8 space-y-5">
						<div className="space-y-2">
							<Label htmlFor="email">Email</Label>
							<div className="relative">
								<Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									id="email"
									type="email"
									autoComplete="email"
									required
									placeholder="admin@reelpay.io"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									disabled={submitting}
									className="h-11 pl-10"
								/>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="password">Password</Label>
							<div className="relative">
								<Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									id="password"
									type={showPassword ? "text" : "password"}
									autoComplete="current-password"
									required
									placeholder="••••••••"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									disabled={submitting}
									className="h-11 pl-10 pr-11"
								/>
								<button
									type="button"
									onClick={() => setShowPassword((v) => !v)}
									aria-label={showPassword ? "Hide password" : "Show password"}
									className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
								>
									{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
								</button>
							</div>
						</div>

						{error && (
							<p
								className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
								role="alert"
							>
								{error}
							</p>
						)}

						<Button type="submit" size="lg" disabled={submitting} className="h-11 w-full">
							{submitting ? (
								<>
									<Loader2 className="animate-spin" />
									Signing in…
								</>
							) : (
								"Sign in"
							)}
						</Button>
					</form>

					{MOCKS_ENABLED && (
						<p className="mt-6 text-center text-xs text-muted-foreground">
							Mock mode is on: any email plus a password of at least 6 characters.
						</p>
					)}
				</div>
			</div>
		</main>
	);
}
