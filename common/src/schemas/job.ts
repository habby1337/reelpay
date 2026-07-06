import { z } from 'zod';

export const JobStatusSchema = z.enum(['queued', 'processing', 'completed', 'failed']);

export const JobSchema = z.object({
	id: z.string(),
	rawFileId: z.string(),
	status: JobStatusSchema,
	createdAt: z.coerce.date(),
	updatedAt: z.coerce.date(),
	createdBy: z.string(),
	updatedBy: z.string(),
});

export type JobStatus = z.infer<typeof JobStatusSchema>;
export type Job = z.infer<typeof JobSchema>;
