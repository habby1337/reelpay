import { DbClient, SqlPlaceholders } from "@habby1337/common";
import { RawFileData } from "../interfaces/film";

export class FilmModel {
  static async addRawFilm(dbClient: DbClient, id: string, s3_key: string, metadata: RawFileData): Promise<void> {
   const phs: SqlPlaceholders[] = [
    id,
    s3_key,
    JSON.stringify(metadata),
   ] 
   const sql = 'INSERT INTO raw_files (id, s3_key, data) VALUES (?, ?, ?)';

    await dbClient.insert(sql, phs);

  }
}