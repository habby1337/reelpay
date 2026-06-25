"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.meter = void 0;
const sdk_node_1 = require("@opentelemetry/sdk-node");
const auto_instrumentations_node_1 = require("@opentelemetry/auto-instrumentations-node");
const exporter_trace_otlp_http_1 = require("@opentelemetry/exporter-trace-otlp-http");
const exporter_metrics_otlp_http_1 = require("@opentelemetry/exporter-metrics-otlp-http");
const sdk_metrics_1 = require("@opentelemetry/sdk-metrics");
const sdk = new sdk_node_1.NodeSDK({
    serviceName: process.env.OTEL_SERVICE_NAME || 'edge-api',
    traceExporter: new exporter_trace_otlp_http_1.OTLPTraceExporter({
        url: process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT
            || 'http://otel-collector:4318/v1/traces',
    }),
    metricReader: new sdk_metrics_1.PeriodicExportingMetricReader({
        exporter: new exporter_metrics_otlp_http_1.OTLPMetricExporter({
            url: process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT
                || 'http://otel-collector:4318/v1/metrics',
        }),
        exportIntervalMillis: 5000,
    }),
    instrumentations: [
        (0, auto_instrumentations_node_1.getNodeAutoInstrumentations)({
            '@opentelemetry/instrumentation-fs': { enabled: false },
            '@opentelemetry/instrumentation-express': { enabled: true },
        }),
    ],
});
sdk.start();
process.on('SIGTERM', () => {
    sdk.shutdown().finally(() => process.exit(0));
});
const api_1 = require("@opentelemetry/api");
exports.meter = api_1.metrics.getMeter('edge-api');
