import UploadForm from "@/components/form/UploadForm";

export default function Home() {
	return (
		<section className="flex flex-col gap-4 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
			<h1>Admin Portal</h1>
			<p>Welcome to the admin dashboard. Here you can manage the films and users.</p>
			<div>
				<h2>Films</h2>
				<p>
					Here you can manage the films. You can add, edit and delete films. You can also upload the raw video and
					convert it to HLS.
				</p>
				<div>
					<h3>Upload Raw Video</h3>
					<p>Here you can upload the raw video. The video will be converted to HLS and stored in the S3 bucket.</p>
					<UploadForm />
				</div>
				<div>
					<h3>Convert to HLS</h3>
					<p>Here you can convert the raw video to HLS. The HLS will be stored in the S3 bucket.</p>
					<button>Convert</button>
				</div>
			</div>
		</section>
	);
}
