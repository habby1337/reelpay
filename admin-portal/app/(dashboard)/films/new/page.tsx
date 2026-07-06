import UploadForm from "@/components/form/UploadForm";
import PageHeader from "@/components/layout/PageHeader";

export default function NewFilmPage() {
	return (
		<>
			<PageHeader
				eyebrow="Catalog"
				title="Add a new film"
				description="Fill in the metadata, upload the video master and publish it to the catalog. The preview on the right updates in real time."
			/>
			<UploadForm />
		</>
	);
}
