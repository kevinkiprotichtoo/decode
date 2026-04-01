import express, { Express, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import { v4 as uuidv4 } from 'uuid';
import logger from './utils/logger.js';
import { config } from './config/index.js';
import { authenticate } from './middleware/auth.js';
import MCPServer from './mcp/server.js';
import type { MCPRequest } from './types/index.js';

const app: Express = express();
const mcpServer = new MCPServer();

// Security middleware
if (config.security.enableHelmet) {
    app.use(helmet());
}

// CORS middleware
app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;

    if (origin && config.security.corsOrigins.includes(origin)) {
        res.header('Access-Control-Allow-Origin', origin);
    }

    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');
    res.header('Access-Control-Allow-Credentials', 'true');

    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
        return;
    }

    next();
});

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
    const requestId = uuidv4();
    req.id = requestId;

    const startTime = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - startTime;
        logger.info(
            {
                requestId,
                method: req.method,
                path: req.path,
                statusCode: res.statusCode,
                duration,
            },
            'Completed request'
        );
    });

    next();
});

// Authentication middleware
app.use(authenticate);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
    });
});

// Readiness probe for Cloud Run
app.get('/readiness', (req: Request, res: Response) => {
    res.status(200).json({
        status: 'ready',
        timestamp: new Date().toISOString(),
    });
});

// MCP RPC endpoint
app.post('/rpc', async (req: Request, res: Response) => {
    try {
        const request = req.body as MCPRequest;

        if (!request.method) {
            res.status(400).json({
                error: 'Missing required field: method',
            });
            return;
        }

        logger.debug('Processing RPC request: %s', request.method);

        const response = await mcpServer.handleRequest(request);

        // Map our response format to JSON-RPC format if needed
        const rpcResponse = {
            jsonrpc: '2.0',
            result: response,
            id: req.body.id || null,
        };

        res.status(200).json(rpcResponse);
    } catch (error) {
        logger.error('RPC handler error:', error);
        res.status(500).json({
            jsonrpc: '2.0',
            error: {
                code: -32603,
                message: 'Internal server error',
            },
            id: req.body?.id || null,
        });
    }
});

// MPESA callback endpoint
app.post('/callback/stkpush', async (req: Request, res: Response) => {
    try {
        logger.info('Received STK Push callback');
        logger.debug('Callback payload: %j', req.body);

        // Parse the callback
        const result = req.body.Body?.stkCallback;

        if (result) {
            logger.info('STK Push callback processed: %s', result.CheckoutRequestID);
        }

        // Always return 200 to acknowledge receipt
        res.status(200).json({
            result: {
                resultCode: 0,
                resultDesc: 'Callback received',
            },
        });
    } catch (error) {
        logger.error('Callback handler error:', error);
        res.status(200).json({
            result: {
                resultCode: 1,
                resultDesc: 'Error processing callback',
            },
        });
    }
});

// 404 handler
app.use((req: Request, res: Response) => {
    res.status(404).json({
        error: 'Not found',
        path: req.path,
    });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    logger.error('Unhandled error:', err);

    res.status(500).json({
        error: 'Internal server error',
        message: config.server.environment === 'development' ? err.message : undefined,
    });
});

// Augment Express Request type
declare global {
    namespace Express {
        interface Request {
            id?: string;
        }
    }
}

export default app;
