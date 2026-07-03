import { DbClient, SqlPlaceholders } from "@habby1337/common";
import { RawFileData, TransformStatus } from "../interfaces/film";

export class FilmModel {
  private dbClient: DbClient;
  constructor() {
    this.dbClient = new DbClient();
  }
  async add(status: TransformStatus, filmData: RawFileData): Promise<void> {
    const phs: SqlPlaceholders[] = [
      status,
      filmData.title,
      filmData.description,
      filmData.year,
      filmData.durationMinutes,
      filmData.tags.join(','),
      filmData.priceUsd,
      filmData.posterUrl,
      filmData.fileType,
    ];
    const sql = 'INSERT INTO films (status, title, description, year, duration_minutes, tags, price_usd, poster_url, file_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';

    await this.dbClient.insert(sql, phs);

  }
}