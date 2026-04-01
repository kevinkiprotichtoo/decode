import { Request, Response, NextFunction } from 'express';
import { auth } from 'express-oauth2-jwt-bearer';
import logger from '../utils/logger.js';
import { config } from '../config/index.js';

/**
 * Middleware to verify API Key
 */
export const verifyAPIKey = (req: Request, res: Response, next: NextFunction): void => {
    if (!config.auth.apiKey.enabled) {
        next();
        return;
    }

    const apiKey = req.headers[config.auth.apiKey.headerName.toLowerCase()] as string;

    if (!apiKey) {
        logger.warn('API Key not provided');
        res.status(401).json({ error: 'Unauthorized: API Key required' });
        return;
    }

    // TODO: Verify API Key against database/cache
    // For now, accept any non-empty key in development
    if (config.server.environment === 'production') {
        // In production, validate against stored keys
        const isValid = validateAPIKey(apiKey);
        if (!isValid) {
            logger.warn('Invalid API Key: %s', apiKey.substring(0, 10));
            res.status(401).json({ error: 'Unauthorized: Invalid API Key' });
            return;
        }
    }

    logger.debug('API Key verified');
    next();
};

/**
 * Middleware to verify OAuth2 JWT
 */
export const verifyOAuth2 = auth({
    audience: config.auth.oauth2.audience,
    issuerBaseURL: process.env.OAUTH2_ISSUER_BASE_URL || 'https://accounts.google.com',
    tokenSigningAlg: 'RS256',
});

/**
 * Combined authentication middleware
 */
export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
    if (!config.auth.oauth2.enabled && !config.auth.apiKey.enabled) {
        next();
        return;
    }

    // Check for API Key first
    const apiKey = req.headers[config.auth.apiKey.headerName.toLowerCase()] as string;
    if (apiKey && config.auth.apiKey.enabled) {
        verifyAPIKey(req, res, next);
        return;
    }

    // Fall back to OAuth2
    if (config.auth.oauth2.enabled) {
        verifyOAuth2(req, res, next);
        return;
    }

    next();
};

/**
 * Placeholder function to validate API Key
 * Replace with actual implementation to check against database/cache
 */
function validateAPIKey(apiKey: string): boolean {
    // TODO: Implement actual validation logic
    // This is a placeholder that accepts any 32+ character string
    return apiKey.length >= 32;
}

export default {
    verifyAPIKey,
    verifyOAuth2,
    authenticate,
};
