import { useCallback, useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string }

/**
 * Minimal async-data hook for the mocked API layer. Re-runs whenever any value
 * in `deps` changes, and exposes `reload()` for retry buttons. Once the real
 * edge-api is in place this can be swapped for SWR/React Query with no UI churn.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]): AsyncState<T> & { reload: () => void } {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' })
  const [nonce, setNonce] = useState(0)

  const reload = useCallback(() => setNonce((n) => n + 1), [])

  useEffect(() => {
    let active = true
    setState({ status: 'loading' })

    fn()
      .then((data) => {
        if (active) setState({ status: 'success', data })
      })
      .catch((err: unknown) => {
        if (active) {
          setState({
            status: 'error',
            error: err instanceof Error ? err.message : 'Unknown error',
          })
        }
      })

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce])

  return { ...state, reload }
}
