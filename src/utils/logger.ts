import pino from 'pino';
import pinoCloudLogging from 'pino-cloud-logging';
import { config } from '../config/index.js';

const transport = pinoCloudLogging.createTransport({
    projectId: config.gcp.projectId,
});

const logger = pino(
    {
        level: config.server.logLevel,
        timestamp: pino.stdTimeFunctions.isoTime,
        formatters: {
            level: (label) => {
                return { level: label.toUpperCase() };
            },
        },
    },
    config.server.environment === 'production' ? transport : pino.transport({
        target: 'pino-pretty',
        options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
        },
    })
);

export default logger;
