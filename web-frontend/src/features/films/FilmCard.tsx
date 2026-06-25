import { Link } from '@tanstack/react-router'
import { Clock, ArrowRight } from 'lucide-react'
import { formatDuration } from '@/lib/utils'
import type { Film } from './types'

export function FilmCard({ film }: { film: Film }) {
  return (
    <Link
      to="/films/$id"
      params={{ id: film.id }}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/60"
    >
      <div className="relative aspect-2/3 overflow-hidden bg-muted">
        <img
          src={film.posterUrl || '/placeholder.svg'}
          alt={`Poster for ${film.title}`}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute right-2 top-2 rounded-full bg-background/85 px-2.5 py-1 text-xs font-semibold text-foreground backdrop-blur">
          ${film.priceUsd.toFixed(2)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-pretty font-semibold leading-tight">{film.title}</h3>
          <span className="shrink-0 text-xs text-muted-foreground">{film.year}</span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {film.shortDescription}
        </p>

        <div className="mt-auto flex items-center justify-between pt-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden />
            {formatDuration(film.durationMinutes)}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-primary">
            View details
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  )
}
