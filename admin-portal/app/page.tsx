import UploadForm from "@/components/form/UploadForm";
import AppHeader from "@/components/layout/AppHeader";

export default function Home() {
	return (
		<>
			<AppHeader />
			<main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
				<div className="mb-8">
					<h1 className="text-2xl font-semibold tracking-tight">Films</h1>
					<p className="mt-1 text-sm text-muted-foreground">
						Aggiungi nuovi titoli al catalogo caricando il video sorgente e i relativi metadati.
					</p>
				</div>
				<UploadForm />
			</main>
		</>
	);
}
