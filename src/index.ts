import app from './express.js';
import logger from './utils/logger.js';
import { config } from './config/index.js';

const PORT = config.server.port;

// Start the server
const server = app.listen(PORT, () => {
    logger.info(`MPESA Express MCP Server listening on port ${PORT}`);
    logger.info(`Environment: ${config.server.environment}`);
    logger.info(`MPESA Environment: ${config.mpesa.environment}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully');
    server.close(() => {
        logger.info('Server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    logger.info('SIGINT received, shutting down gracefully');
    server.close(() => {
        logger.info('Server closed');
        process.exit(0);
    });
});

// Unhandled error handler
process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

export default server;
