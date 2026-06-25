// src/lib/otel.ts
import { WebTracerProvider } from '@opentelemetry/sdk-trace-web'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http'
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-base'
import { registerInstrumentations } from '@opentelemetry/instrumentation'
import { FetchInstrumentation } from '@opentelemetry/instrumentation-fetch'
import { DocumentLoadInstrumentation } from '@opentelemetry/instrumentation-document-load'
import { ZoneContextManager } from '@opentelemetry/context-zone'
import { resourceFromAttributes } from '@opentelemetry/resources'
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions'

let initialized = false

export function initOtel() {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  const provider = new WebTracerProvider({
    resource: resourceFromAttributes({
      [ATTR_SERVICE_NAME]: import.meta.env.VITE_OTEL_SERVICE_NAME || 'web-frontend',
    }),
    spanProcessors: [
      new BatchSpanProcessor(
        new OTLPTraceExporter({
          url: import.meta.env.VITE_OTEL_TRACES_ENDPOINT || 'http://localhost:4318/v1/traces',
        }),
      ),
    ],
  })

  provider.register({
    contextManager: new ZoneContextManager(),
  })

  registerInstrumentations({
    instrumentations: [
      new DocumentLoadInstrumentation(),
      new FetchInstrumentation({
        // Propaga traceparent verso l'API → trace end-to-end
        propagateTraceHeaderCorsUrls: [
          /api\.localhost/,
          import.meta.env.VITE_API_URL,
        ].filter(Boolean),
        // Non tracciare le chiamate al collector stesso
        ignoreUrls: [/v1\/traces/],
      }),
    ],
  })
}