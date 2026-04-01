// Type definitions for MPESA Express and MCP Server

export interface MPESAConfig {
    consumerKey: string;
    consumerSecret: string;
    shortCode: string;
    passKey: string;
    initiatorName: string;
    initiatorPassword: string;
    environment: 'production' | 'sandbox';
}

export interface AuthToken {
    accessToken: string;
    expiresIn: number;
    tokenType: string;
}

export interface STKPushRequest {
    phoneNumber: string;
    amount: number;
    accountReference: string;
    transactionDesc: string;
    callbackUrl: string;
}

export interface STKPushResponse {
    responseCode: string;
    responseDescription: string;
    merchantRequestID: string;
    checkoutRequestID: string;
    customerMessage: string;
}

export interface TransactionRecord {
    id: string;
    phoneNumber: string;
    amount: number;
    status: 'pending' | 'completed' | 'failed';
    merchantRequestID: string;
    checkoutRequestID: string;
    timestamp: Date;
    resultCode?: string;
    resultDesc?: string;
    receiptNumber?: string;
}

export interface MCPRequest {
    method: string;
    params?: Record<string, unknown>;
}

export interface MCPResponse {
    resultCode: string;
    resultDescription: string;
    data?: unknown;
}

export interface APIKeyAuth {
    keyId: string;
    keySecret: string;
    name: string;
}

export interface OAuth2Config {
    clientId: string;
    clientSecret: string;
    tokenEndpoint: string;
    audience?: string;
}
