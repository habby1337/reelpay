type PageHeaderProps = {
	eyebrow: string;
	title: string;
	description?: string;
	actions?: React.ReactNode;
};

export default function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
	return (
		<div className="mb-8 flex flex-wrap items-end justify-between gap-4">
			<div>
				<p className="text-xs font-medium uppercase tracking-widest text-primary">{eyebrow}</p>
				<h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
				{description && <p className="mt-3 max-w-2xl text-base text-muted-foreground">{description}</p>}
			</div>
			{actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
		</div>
	);
}
