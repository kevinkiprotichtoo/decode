import { CloudLogging } from '@google-cloud/logging';
import { MetricServiceClient } from '@google-cloud/monitoring';
import { config } from '../config/index.js';
import logger from '../utils/logger.js';

export class MonitoringService {
    private loggingClient: CloudLogging;
    private metricClient: MetricServiceClient;

    constructor() {
        this.loggingClient = new CloudLogging({
            projectId: config.gcp.projectId,
        });
        this.metricClient = new MetricServiceClient({
            projectId: config.gcp.projectId,
        });
    }

    /**
     * Create a custom metric for request tracking
     */
    async recordRequestMetric(
        method: string,
        statusCode: number,
        duration: number
    ): Promise<void> {
        try {
            const projectName = this.metricClient.projectPath(config.gcp.projectId);

            const timeSeries = {
                metric: {
                    type: 'custom.googleapis.com/mpesa_express_mcp/request',
                    labels: {
                        method,
                        status: String(statusCode),
                    },
                },
                resource: {
                    type: 'global',
                    labels: {},
                },
                points: [
                    {
                        interval: {
                            endTime: {
                                seconds: Math.floor(Date.now() / 1000),
                            },
                        },
                        value: {
                            doubleValue: duration,
                        },
                    },
                ],
            };

            await this.metricClient.createTimeSeries({
                name: projectName,
                timeSeries: [timeSeries],
            });

            logger.debug('Request metric recorded: %s %s (%dms)', method, statusCode, duration);
        } catch (error) {
            logger.debug('Failed to record metric:', error);
            // Don't throw - monitoring shouldn't block request handling
        }
    }

    /**
     * Record MPESA API errors
     */
    async recordMPESAError(
        method: string,
        statusCode: number,
        errorCode: string
    ): Promise<void> {
        try {
            const projectName = this.metricClient.projectPath(config.gcp.projectId);

            const timeSeries = {
                metric: {
                    type: 'custom.googleapis.com/mpesa_express_mcp/api_error',
                    labels: {
                        method,
                        error_code: errorCode,
                    },
                },
                resource: {
                    type: 'global',
                    labels: {},
                },
                points: [
                    {
                        interval: {
                            endTime: {
                                seconds: Math.floor(Date.now() / 1000),
                            },
                        },
                        value: {
                            int64Value: 1,
                        },
                    },
                ],
            };

            await this.metricClient.createTimeSeries({
                name: projectName,
                timeSeries: [timeSeries],
            });

            logger.debug('MPESA error metric recorded: %s', errorCode);
        } catch (error) {
            logger.debug('Failed to record error metric:', error);
        }
    }

    /**
     * Record transaction metrics
     */
    async recordTransactionMetric(
        status: 'pending' | 'completed' | 'failed',
        amount: number
    ): Promise<void> {
        try {
            const projectName = this.metricClient.projectPath(config.gcp.projectId);

            const timeSeries = {
                metric: {
                    type: 'custom.googleapis.com/mpesa_express_mcp/transaction',
                    labels: {
                        status,
                    },
                },
                resource: {
                    type: 'global',
                    labels: {},
                },
                points: [
                    {
                        interval: {
                            endTime: {
                                seconds: Math.floor(Date.now() / 1000),
                            },
                        },
                        value: {
                            doubleValue: amount,
                        },
                    },
                ],
            };

            await this.metricClient.createTimeSeries({
                name: projectName,
                timeSeries: [timeSeries],
            });

            logger.debug('Transaction metric recorded: %s (%s)', status, amount);
        } catch (error) {
            logger.debug('Failed to record transaction metric:', error);
        }
    }

    /**
     * Create structured log entry
     */
    async logStructured(
        severity: 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL',
        message: string,
        data?: Record<string, unknown>
    ): Promise<void> {
        try {
            const log = this.loggingClient.log('mpesa-express-mcp');

            const metadata = {
                severity,
                timestamp: new Date().toISOString(),
            };

            const entry = log.entry(metadata, {
                message,
                ...data,
            });

            await log.write(entry);

            logger.debug('Structured log written: %s', message);
        } catch (error) {
            logger.debug('Failed to write structured log:', error);
        }
    }
}

export default MonitoringService;
