import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { getFilmById } from './api'
import { FilmDetails } from './FilmDetails'
import { useAsync } from '@/hooks/useAsync'
import { ErrorView, LoadingView } from '@/components/StatusViews'

export function FilmDetailPage({ id }: { id: string }) {
  const state = useAsync(() => getFilmById(id), [id])

  return (
    <div className="flex flex-col gap-6">
      <Link
        to="/films"
        className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to catalog
      </Link>

      {state.status === 'loading' && <LoadingView label="Loading film…" />}

      {state.status === 'error' && <ErrorView message={state.error} onRetry={state.reload} />}

      {state.status === 'success' && <FilmDetails film={state.data} />}
    </div>
  )
}
