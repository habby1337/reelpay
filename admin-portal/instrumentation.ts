// apps/nextjs-app/src/instrumentation.ts
import { registerOTel } from '@vercel/otel'
import { metrics } from '@opentelemetry/api'
import { MeterProvider, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics'
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http'

// 1. Configura Vercel OTel per tracing auto-instrumentation
registerOTel({ serviceName: process.env.OTEL_SERVICE_NAME || 'admin-portal' })

// 2. Configura MeterProvider custom per metriche -> OTLP -> Collector
const meterProvider = new MeterProvider({
  readers: [
    new PeriodicExportingMetricReader({
      exporter: new OTLPMetricExporter({
        url: process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT || 'http://otel-collector:4318/v1/metrics',
      }),
      exportIntervalMillis: 5000,
    }),
  ],
})

// 3. Imposta come global MeterProvider
metrics.setGlobalMeterProvider(meterProvider)

// 4. Export helper per creare metriche custom nei route handler
export const meter = metrics.getMeter('app-metrics')

export function register() {
  // Questa funzione viene chiamata automaticamente da Next.js all'avvio
  // Qui puoi registrare metriche custom globali se vuoi
}