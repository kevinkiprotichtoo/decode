import type { MCPRequest, MCPResponse, STKPushRequest } from '../types/index.js';
import logger from '../utils/logger.js';
import MPESAService from '../services/mpesaService.js';
import FirestoreService from '../services/firestoreService.js';
import { config } from '../config/index.js';

export class MCPServer {
    private mpesaService: MPESAService;
    private firestoreService: FirestoreService;

    constructor() {
        this.mpesaService = new MPESAService(config.mpesa);
        this.firestoreService = new FirestoreService();
    }

    /**
     * Handle MCP request
     */
    async handleRequest(request: MCPRequest): Promise<MCPResponse> {
        try {
            logger.info('Handling MCP request: %s', request.method);

            switch (request.method) {
                case 'mpesa.stk_push':
                    return await this.handleSTKPush(request.params as STKPushRequest);

                case 'mpesa.query_status':
                    return await this.handleQueryStatus(request.params as Record<string, unknown>);

                case 'mpesa.get_transaction':
                    return await this.handleGetTransaction(request.params as Record<string, unknown>);

                case 'health':
                    return this.handleHealth();

                default:
                    return {
                        resultCode: '400',
                        resultDescription: `Unknown method: ${request.method}`,
                    };
            }
        } catch (error) {
            logger.error('MCP request handler error:', error);
            return {
                resultCode: '500',
                resultDescription: 'Internal server error',
            };
        }
    }

    /**
     * Handle STK Push request
     */
    private async handleSTKPush(params: STKPushRequest): Promise<MCPResponse> {
        try {
            logger.debug('Processing STK Push request for phone: %s', params.phoneNumber);

            // Validate request parameters
            if (!params.phoneNumber || !params.amount || !params.accountReference) {
                return {
                    resultCode: '400',
                    resultDescription: 'Missing required parameters: phoneNumber, amount, accountReference',
                };
            }

            // Format phone number (ensure it starts with 254 for Kenya)
            const phoneNumber = this.formatPhoneNumber(params.phoneNumber);

            // Initiate STK Push
            const stkResponse = await this.mpesaService.initiateSTKPush({
                ...params,
                phoneNumber,
            });

            // Save transaction to Firestore
            const transaction = await this.firestoreService.saveTransaction({
                phoneNumber,
                amount: params.amount,
                status: 'pending',
                merchantRequestID: stkResponse.merchantRequestID,
                checkoutRequestID: stkResponse.checkoutRequestID,
                accountReference: params.accountReference,
                transactionDesc: params.transactionDesc,
            });

            logger.info('STK Push processed successfully: %s', stkResponse.checkoutRequestID);

            return {
                resultCode: stkResponse.responseCode,
                resultDescription: stkResponse.responseDescription,
                data: {
                    transactionId: transaction.id,
                    checkoutRequestID: stkResponse.checkoutRequestID,
                    merchantRequestID: stkResponse.merchantRequestID,
                    customerMessage: stkResponse.customerMessage,
                },
            };
        } catch (error) {
            logger.error('STK Push handling failed:', error);
            return {
                resultCode: '500',
                resultDescription: 'Failed to initiate STK Push',
            };
        }
    }

    /**
     * Handle status query request
     */
    private async handleQueryStatus(params: Record<string, unknown>): Promise<MCPResponse> {
        try {
            const checkoutRequestID = params.checkoutRequestID as string;

            if (!checkoutRequestID) {
                return {
                    resultCode: '400',
                    resultDescription: 'Missing required parameter: checkoutRequestID',
                };
            }

            // Query from MPESA API
            const queryResult = await this.mpesaService.querySTKPushStatus(checkoutRequestID);

            // Update transaction in Firestore
            const transaction = await this.firestoreService.getTransactionByCheckoutRequestID(
                checkoutRequestID
            );

            if (transaction) {
                await this.firestoreService.updateTransaction(transaction.id, {
                    status: this.mapMPESAStatusToTransaction((queryResult.ResultCode as unknown as string) || ''),
                    resultCode: queryResult.ResultCode as string,
                    resultDesc: queryResult.ResultDesc as string,
                    receiptNumber: queryResult.MerchantRequestID as string,
                });
            }

            return {
                resultCode: '0',
                resultDescription: 'Success',
                data: queryResult,
            };
        } catch (error) {
            logger.error('Status query handling failed:', error);
            return {
                resultCode: '500',
                resultDescription: 'Failed to query status',
            };
        }
    }

    /**
     * Handle get transaction request
     */
    private async handleGetTransaction(params: Record<string, unknown>): Promise<MCPResponse> {
        try {
            const transactionId = params.transactionId as string;

            if (!transactionId) {
                return {
                    resultCode: '400',
                    resultDescription: 'Missing required parameter: transactionId',
                };
            }

            const transaction = await this.firestoreService.getTransaction(transactionId);

            if (!transaction) {
                return {
                    resultCode: '404',
                    resultDescription: 'Transaction not found',
                };
            }

            return {
                resultCode: '0',
                resultDescription: 'Success',
                data: transaction,
            };
        } catch (error) {
            logger.error('Get transaction handling failed:', error);
            return {
                resultCode: '500',
                resultDescription: 'Failed to get transaction',
            };
        }
    }

    /**
     * Handle health check
     */
    private handleHealth(): MCPResponse {
        return {
            resultCode: '0',
            resultDescription: 'Server is healthy',
            data: {
                status: 'ok',
                timestamp: new Date().toISOString(),
                version: '1.0.0',
            },
        };
    }

    /**
     * Format phone number to Safaricom format
     */
    private formatPhoneNumber(phoneNumber: string): string {
        // Remove any non-digit characters
        const cleaned = phoneNumber.replace(/\D/g, '');

        // If starts with 0, replace with 254
        if (cleaned.startsWith('0')) {
            return `254${cleaned.substring(1)}`;
        }

        // If doesn't start with 254, assume it's Kenya and add prefix
        if (!cleaned.startsWith('254')) {
            return `254${cleaned}`;
        }

        return cleaned;
    }

    /**
     * Map MPESA status code to transaction status
     */
    private mapMPESAStatusToTransaction(
        resultCode: string
    ): 'pending' | 'completed' | 'failed' {
        switch (resultCode) {
            case '0':
                return 'completed';
            case '1':
            case '2':
                return 'pending';
            default:
                return 'failed';
        }
    }
}

export default MCPServer;
