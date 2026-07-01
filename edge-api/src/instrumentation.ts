import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { metrics } from '@opentelemetry/api';

const sdk = new NodeSDK({
	serviceName: process.env.OTEL_SERVICE_NAME || 'edge-api',
	traceExporter: new OTLPTraceExporter({
		url:
			process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
			'http://otel-collector:4318/v1/traces',
	}),
	metricReader: new PeriodicExportingMetricReader({
		exporter: new OTLPMetricExporter({
			url:
				process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT ||
				'http://otel-collector:4318/v1/metrics',
		}),
		exportIntervalMillis: 5000,
	}),
	instrumentations: [
		getNodeAutoInstrumentations({
			'@opentelemetry/instrumentation-fs': { enabled: false },
			'@opentelemetry/instrumentation-express': { enabled: true },
			'@opentelemetry/instrumentation-mysql2': { enabled: true },
			'@opentelemetry/instrumentation-aws-sdk': { enabled: true },
		}),
	],
});

sdk.start();

const exitHandler = () => {
	console.info('Received SIGTERM/SIGINT signal, shutting down...');
	sdk.shutdown().finally(() => process.exit(0));
};

process.on('SIGTERM', exitHandler);
process.on('SIGINT', exitHandler);

export const meter = metrics.getMeter('edge-api');
export default sdk;
