"use client";

import { CheckCircle2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FormFieldProps = {
	id: string;
	label: string;
	hint?: string;
	error?: string;
	isValid?: boolean;
	showValid?: boolean;
	children: React.ReactNode;
};

export default function FormField({ id, label, hint, error, isValid, showValid, children }: FormFieldProps) {
	const hasError = Boolean(error);

	return (
		<div className="space-y-2">
			<div className="flex items-center justify-between gap-2">
				<Label htmlFor={id} className={cn(hasError && "text-destructive")}>
					{label}
				</Label>
				{showValid && isValid && !hasError && (
					<span className="flex items-center gap-1 text-xs text-emerald-500">
						<CheckCircle2 className="size-3" />
						Ok
					</span>
				)}
			</div>
			{children}
			{hasError ? (
				<p className="text-xs text-destructive" role="alert">
					{error}
				</p>
			) : hint ? (
				<p className="text-xs text-muted-foreground">{hint}</p>
			) : null}
		</div>
	);
}
