import { useEffect } from 'react'
import { initOtel } from '../lib/otel'

export function OtelInit() {
  useEffect(() => {
    initOtel()
  }, [])

  return null
}
