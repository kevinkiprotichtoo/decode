import axios, { AxiosInstance } from 'axios';
import Base64 from './base64.js';
import logger from '../utils/logger.js';
import type {
    MPESAConfig,
    AuthToken,
    STKPushRequest,
    STKPushResponse,
} from '../types/index.js';

export class MPESAService {
    private config: MPESAConfig;
    private axiosInstance: AxiosInstance;
    private authToken: AuthToken | null = null;
    private tokenExpiryTime: number = 0;

    constructor(config: MPESAConfig) {
        this.config = config;
        this.axiosInstance = axios.create({
            timeout: 30000,
        });
    }

    /**
     * Get the appropriate endpoint base URL
     */
    private getBaseUrl(): string {
        const endpoints = {
            sandbox: {
                authUrl: 'https://sandbox.safaricom.co.ke/oauth/v1/generate',
                stkPushUrl: 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
            },
            production: {
                authUrl: 'https://api.safaricom.co.ke/oauth/v1/generate',
                stkPushUrl: 'https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
            },
        };

        return this.config.environment === 'production'
            ? endpoints.production.stkPushUrl
            : endpoints.sandbox.stkPushUrl;
    }

    /**
     * Get authentication token from Safaricom
     */
    private async getAuthToken(): Promise<string> {
        try {
            // Check if cached token is still valid
            if (this.authToken && this.tokenExpiryTime > Date.now()) {
                return this.authToken.accessToken;
            }

            const credentials = Base64.encode(
                `${this.config.consumerKey}:${this.config.consumerSecret}`
            );

            const endpoints = {
                sandbox: 'https://sandbox.safaricom.co.ke/oauth/v1/generate',
                production: 'https://api.safaricom.co.ke/oauth/v1/generate',
            };

            const authUrl = this.config.environment === 'production'
                ? endpoints.production
                : endpoints.sandbox;

            const response = await this.axiosInstance.get<AuthToken>(authUrl, {
                headers: {
                    Authorization: `Basic ${credentials}`,
                },
                params: {
                    grant_type: 'client_credentials',
                },
            });

            this.authToken = response.data;
            this.tokenExpiryTime = Date.now() + (response.data.expiresIn * 1000);

            logger.info('Successfully obtained MPESA authentication token');
            return response.data.accessToken;
        } catch (error) {
            logger.error('Failed to get MPESA auth token:', error);
            throw new Error('MPESA authentication failed');
        }
    }

    /**
     * Initiate STK Push (Express Checkout)
     */
    async initiateSTKPush(request: STKPushRequest): Promise<STKPushResponse> {
        try {
            const token = await this.getAuthToken();

            // Generate timestamp (YYYYMMDDHHmmss format)
            const timestamp = this.generateTimestamp();

            // Generate password: Base64(Shortcode + Passkey + Timestamp)
            const password = Base64.encode(
                `${this.config.shortCode}${this.config.passKey}${timestamp}`
            );

            const payload = {
                BusinessShortCode: this.config.shortCode,
                Password: password,
                Timestamp: timestamp,
                TransactionType: 'CustomerPayBillOnline',
                Amount: Math.ceil(request.amount),
                PartyA: request.phoneNumber,
                PartyB: this.config.shortCode,
                PhoneNumber: request.phoneNumber,
                CallBackURL: request.callbackUrl,
                AccountReference: request.accountReference,
                TransactionDesc: request.transactionDesc,
            };

            logger.info('Initiating STK Push for phone: %s', request.phoneNumber);

            const response = await this.axiosInstance.post<STKPushResponse>(
                this.getBaseUrl(),
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            logger.info('STK Push initiated successfully: %s', response.data.checkoutRequestID);
            return response.data;
        } catch (error) {
            logger.error('STK Push initiation failed:', error);
            throw error;
        }
    }

    /**
     * Query STK Push status
     */
    async querySTKPushStatus(
        checkoutRequestID: string
    ): Promise<Record<string, unknown>> {
        try {
            const token = await this.getAuthToken();
            const timestamp = this.generateTimestamp();
            const password = Base64.encode(
                `${this.config.shortCode}${this.config.passKey}${timestamp}`
            );

            const endpoints = {
                sandbox: 'https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query',
                production: 'https://api.safaricom.co.ke/mpesa/stkpushquery/v1/query',
            };

            const queryUrl = this.config.environment === 'production'
                ? endpoints.production
                : endpoints.sandbox;

            const payload = {
                BusinessShortCode: this.config.shortCode,
                Password: password,
                Timestamp: timestamp,
                CheckoutRequestID: checkoutRequestID,
            };

            logger.info('Querying STK Push status: %s', checkoutRequestID);

            const response = await this.axiosInstance.post(queryUrl, payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            return response.data;
        } catch (error) {
            logger.error('STK Push query failed:', error);
            throw error;
        }
    }

    /**
     * Generate timestamp in YYYYMMDDHHmmss format
     */
    private generateTimestamp(): string {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');

        return `${year}${month}${day}${hours}${minutes}${seconds}`;
    }
}

export default MPESAService;
