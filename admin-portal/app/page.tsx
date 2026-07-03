import UploadForm from "@/components/form/UploadForm";
import AppHeader from "@/components/layout/AppHeader";

export default function Home() {
	return (
		<>
			<AppHeader />
			<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
				<div className="mb-10">
					<p className="text-xs font-medium uppercase tracking-widest text-primary">Catalogo</p>
					<h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Aggiungi un nuovo film</h1>
					<p className="mt-3 max-w-2xl text-base text-muted-foreground">
						Compila i metadati, carica il master video e pubblicalo nel catalogo. L&apos;anteprima a destra si aggiorna
						in tempo reale.
					</p>
				</div>
				<UploadForm />
			</main>
		</>
	);
}
