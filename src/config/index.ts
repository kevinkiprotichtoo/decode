import dotenv from 'dotenv';
import type { MPESAConfig, OAuth2Config } from '../types/index.js';

dotenv.config();

const requiredEnvVars = [
    'MPESA_CONSUMER_KEY',
    'MPESA_CONSUMER_SECRET',
    'MPESA_SHORTCODE',
    'MPESA_PASSKEY',
    'GCP_PROJECT_ID',
];

// Validate required environment variables
requiredEnvVars.forEach((envVar) => {
    if (!process.env[envVar]) {
        console.warn(`Warning: ${envVar} is not set. Some features may not work.`);
    }
});

export const config = {
    // Server Configuration
    server: {
        port: parseInt(process.env.PORT || '8080', 10),
        environment: process.env.NODE_ENV || 'development',
        logLevel: process.env.LOG_LEVEL || 'info',
    },

    // MPESA Configuration
    mpesa: {
        consumerKey: process.env.MPESA_CONSUMER_KEY || '',
        consumerSecret: process.env.MPESA_CONSUMER_SECRET || '',
        shortCode: process.env.MPESA_SHORTCODE || '',
        passKey: process.env.MPESA_PASSKEY || '',
        initiatorName: process.env.MPESA_INITIATOR_NAME || 'testapi',
        initiatorPassword: process.env.MPESA_INITIATOR_PASSWORD || '',
        environment: (process.env.MPESA_ENVIRONMENT || 'sandbox') as 'production' | 'sandbox',
    } as MPESAConfig,

    // Google Cloud Configuration
    gcp: {
        projectId: process.env.GCP_PROJECT_ID || 'your-project-id',
        region: process.env.GCP_REGION || 'us-central1',
    },

    // Authentication Configuration
    auth: {
        // OAuth2 Configuration
        oauth2: {
            enabled: process.env.OAUTH2_ENABLED !== 'false',
            audience: process.env.OAUTH2_AUDIENCE || 'https://mpesa-express-mcp.example.com',
            ignoreExpiration: process.env.NODE_ENV === 'development',
        },
        // API Key Configuration
        apiKey: {
            enabled: process.env.API_KEY_ENABLED !== 'false',
            headerName: process.env.API_KEY_HEADER_NAME || 'X-API-Key',
        },
    },

    // Firestore Configuration
    firestore: {
        enabled: process.env.FIRESTORE_ENABLED !== 'false',
        collectionName: process.env.FIRESTORE_COLLECTION || 'mpesa_transactions',
    },

    // Security Configuration
    security: {
        corsOrigins: (process.env.CORS_ORIGINS || 'https://apigee.googleapis.com').split(','),
        rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW || '900000', 10), // 15 minutes
        rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
        enableHelmet: process.env.ENABLE_HELMET !== 'false',
    },

    // Callback Configuration
    callbacks: {
        stkPushTimeout: parseInt(process.env.STK_PUSH_TIMEOUT || '300000', 10), // 5 minutes
        callbackRetryAttempts: parseInt(process.env.CALLBACK_RETRY_ATTEMPTS || '3', 10),
    },

    // MPESA API Endpoints
    mpesaEndpoints: {
        sandbox: {
            authUrl: 'https://sandbox.safaricom.co.ke/oauth/v1/generate',
            stkPushUrl: 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
            queryUrl: 'https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query',
        },
        production: {
            authUrl: 'https://api.safaricom.co.ke/oauth/v1/generate',
            stkPushUrl: 'https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
            queryUrl: 'https://api.safaricom.co.ke/mpesa/stkpushquery/v1/query',
        },
    },
};

export default config;
