import { delay, apiRequest } from '@/lib/api-client'
import type { Film, PlayResponse } from './types'

export async function getFilms(): Promise<Film[]> {
  await delay()
  return apiRequest<Film[]>('/api/films')
}

export async function getFilmById(id: string): Promise<Film> {
  return apiRequest<Film>(`/api/films/${id}`)
}

/**
 * Authorize playback and return a stream URL.
 * Later this hits the edge-api which validates the rental + JWT and mints a
 * short-lived signed HLS manifest URL.
 */
export async function playFilm(id: string): Promise<PlayResponse> {
  await delay(900)
  const film = await apiRequest<PlayResponse>(`/api/films/${id}/play`)
  return film
}
