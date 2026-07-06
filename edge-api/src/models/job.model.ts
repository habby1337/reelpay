import { v7 as uuidv7 } from 'uuid';
import type { AppKnex } from '@habby1337/common';

export class JobModel {
	static async create(db: AppKnex, rawFileId: string, createdBy: string): Promise<void> {
		await db('jobs').insert({
			id: uuidv7(),
			raw_file_id: rawFileId,
			status: 'queued',
			created_by: createdBy,
			updated_by: createdBy,
		});
	}
}
