import { useState } from 'react'
import { Play, Clock, Calendar, Loader2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { VideoPlayer } from '@/features/player/VideoPlayer'
import { formatDuration } from '@/lib/utils'
import { playFilm } from './api'
import type { Film, PlayResponse } from './types'

type PlayState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'playing'; data: PlayResponse }
  | { status: 'error'; message: string }

export function FilmDetails({ film }: { film: Film }) {
  const [play, setPlay] = useState<PlayState>({ status: 'idle' })

  async function handlePlay() {
    setPlay({ status: 'loading' })
    try {
      const data = await playFilm(film.id)
      setPlay({ status: 'playing', data })
    } catch (err) {
      setPlay({
        status: 'error',
        message: err instanceof Error ? err.message : 'Unable to start playback.',
      })
    }
  }

  return (
    <article className="flex flex-col gap-8">
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <img
          src={film.posterUrl || '/placeholder.svg'}
          alt={`Poster for ${film.title}`}
          className="w-full max-w-[220px] rounded-xl border border-border object-cover"
        />

        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-balance text-3xl font-bold tracking-tight">{film.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-4" aria-hidden />
                {film.year}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" aria-hidden />
                {formatDuration(film.durationMinutes)}
              </span>
            </div>
          </div>

          <ul className="flex flex-wrap gap-2" aria-label="Tags">
            {film.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-border bg-accent px-3 py-1 text-xs text-accent-foreground"
              >
                {tag}
              </li>
            ))}
          </ul>

          <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {film.description}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              onClick={handlePlay}
              disabled={play.status === 'loading'}
              aria-label={`Play ${film.title}`}
            >
              {play.status === 'loading' ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <Play aria-hidden />
              )}
              {play.status === 'loading' ? 'Preparing stream…' : `Play · $${film.priceUsd.toFixed(2)}`}
            </Button>
            <span className="text-xs text-muted-foreground">Pay per film · rental unlocks for 48 hours</span>
          </div>
        </div>
      </div>

      {play.status === 'error' && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-foreground"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
          <span>{play.message}</span>
        </div>
      )}

      {play.status === 'playing' && (
        <section aria-label="Now playing" className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground">Now playing</h2>
          <VideoPlayer streamUrl={play.data.hlsUrl} poster={film.posterUrl} title={film.title} />
        </section>
      )}
    </article>
  )
}
