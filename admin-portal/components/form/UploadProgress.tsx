"use client";

import { Check, Circle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type UploadPhase = "idle" | "registering" | "uploading" | "success" | "error";

type Step = {
	id: UploadPhase;
	label: string;
};

const STEPS: Step[] = [
	{ id: "registering", label: "Registrazione metadati" },
	{ id: "uploading", label: "Upload su S3" },
	{ id: "success", label: "Completato" },
];

function stepIndex(phase: UploadPhase): number {
	if (phase === "registering") return 0;
	if (phase === "uploading") return 1;
	if (phase === "success") return 2;
	return -1;
}

type UploadProgressProps = {
	phase: UploadPhase;
	progress: number;
};

export default function UploadProgress({ phase, progress }: UploadProgressProps) {
	if (phase === "idle" || phase === "error") return null;

	const current = stepIndex(phase);

	return (
		<div className="rounded-xl border border-border/60 bg-card/50 p-4 backdrop-blur-sm">
			<div className="mb-4 flex items-center justify-between">
				{STEPS.map((step, index) => {
					const isDone = current > index;
					const isActive = current === index;

					return (
						<div key={step.id} className="flex flex-1 items-center">
							<div className="flex flex-col items-center gap-1.5">
								<div
									className={cn(
										"flex size-7 items-center justify-center rounded-full border transition-colors",
										isDone && "border-primary bg-primary text-primary-foreground",
										isActive && "border-primary bg-primary/20 text-primary",
										!isDone && !isActive && "border-border bg-muted/50 text-muted-foreground",
									)}
								>
									{isDone ? (
										<Check className="size-3.5" />
									) : isActive ? (
										<Loader2 className="size-3.5 animate-spin" />
									) : (
										<Circle className="size-3 fill-current" />
									)}
								</div>
								<span
									className={cn(
										"hidden text-center text-[10px] leading-tight sm:block",
										isActive ? "font-medium text-foreground" : "text-muted-foreground",
									)}
								>
									{step.label}
								</span>
							</div>
							{index < STEPS.length - 1 && (
								<div
									className={cn(
										"mx-2 mb-5 h-px flex-1 transition-colors",
										current > index ? "bg-primary" : "bg-border",
									)}
								/>
							)}
						</div>
					);
				})}
			</div>

			{phase === "uploading" && (
				<div className="space-y-2">
					<div className="flex items-center justify-between text-xs">
						<span className="text-muted-foreground">Trasferimento file</span>
						<span className="font-mono font-medium tabular-nums">{progress}%</span>
					</div>
					<div className="h-1.5 overflow-hidden rounded-full bg-muted">
						<div
							className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-300"
							style={{ width: `${progress}%` }}
						/>
					</div>
				</div>
			)}
		</div>
	);
}
