import { DbClient } from "@habby1337/common";

export class JobModel {

  static async create(dbClient: DbClient, rawFileId: string, createdBy: string): Promise<void> {
    console.log('creating job', rawFileId, createdBy);
  }
}