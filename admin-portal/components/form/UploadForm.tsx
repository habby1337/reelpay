"use client";

import { z } from "zod";
import Form from "next/form";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import Dropzone from "@/components/form/DropZone";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";

const formSchema = z.object({
	title: z.string().min(1),
	description: z.string().min(1),
	year: z.number().min(1900).max(new Date().getFullYear()),
	durationMinutes: z.number().min(1),
	tags: z.array(z.string()).min(1),
	priceUsd: z.number().min(0),
	posterUrl: z.string().url(),
});

type FormSchema = z.infer<typeof formSchema>;

export default function UploadForm() {
	return (
		<Card className="p-4 w-full ">
			<CardContent className="flex flex-col gap-4">
				<Form action="/api/submit" className="flex flex-col gap-4">
					<Label>Title</Label>
					<Input type="text" name="title" placeholder="Title" />

					<Label>Description</Label>
					<Textarea name="description" placeholder="Description" />

					<Label>Year</Label>
					<Input type="number" name="year" placeholder="Year" />

					<Label>Duration Minutes</Label>
					<Input type="number" name="durationMinutes" placeholder="Duration Minutes" />

					<Label>Tags</Label>
					<Input type="text" name="tags" placeholder="Tags" />
					<Input type="number" name="priceUsd" placeholder="Price USD" />
					<Dropzone
						accept="video/mp4"
						multiple={false}
						onFilesSelected={async (files: File[]) => {
							//get presigned url
							const uploadUrl = await fetch(
								`${process.env.NEXT_PUBLIC_API_URL}/api/films/upload-url?key=${files[0].name}&fileType=${files[0].type}`,
							).then((res) => res.json());
							console.log(uploadUrl);
							//upload file to s3
							// await fetch(uploadUrl.url, {
							// 	method: "PUT",
							// 	body: files[0],
							// });
						}}
					/>
				</Form>
				<Button type="submit">Submit</Button>
			</CardContent>
		</Card>
	);
}
