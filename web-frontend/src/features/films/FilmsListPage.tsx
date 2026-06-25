import { getFilms } from './api'
import { FilmCard } from './FilmCard'
import { useAsync } from '@/hooks/useAsync'
import { ErrorView, FilmGridSkeleton } from '@/components/StatusViews'

export function FilmsListPage() {
  const state = useAsync(getFilms, [])

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
          Browse films
        </h1>
        <p className="text-sm text-muted-foreground">
          Rent individually and stream instantly — no subscription required.
        </p>
      </header>

      {state.status === 'loading' && <FilmGridSkeleton />}

      {state.status === 'error' && <ErrorView message={state.error} onRetry={state.reload} />}

      {state.status === 'success' && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {state.data.map((film) => (
            <FilmCard key={film.id} film={film} />
          ))}
        </div>
      )}
    </div>
  )
}
