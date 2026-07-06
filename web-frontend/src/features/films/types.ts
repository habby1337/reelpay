export type { Film, PlayFilmResponse as PlayResponse } from '@habby1337/common/schemas';

/** Route params for `/films/$id`. */
export interface FilmRouteParams {
  id: string;
}
