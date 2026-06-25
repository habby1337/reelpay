export interface Film {
  id: string
  title: string
  /** Short blurb shown on catalog cards. */
  shortDescription: string
  /** Full synopsis shown on the detail page. */
  description: string
  year: number
  /** Runtime in minutes. */
  durationMinutes: number
  tags: string[]
  /** Rental price in USD for this pay-per-film title. */
  priceUsd: number
  posterUrl: string
}

/** Response returned by `playFilm()` once a rental is authorized. */
export interface PlayResponse {
  filmId: string
  hlsUrl: string
  /** ISO timestamp after which the stream token expires. */
  expiresAt: string
}

/** Route params for `/films/$id`. */
export interface FilmRouteParams {
  id: string
}
