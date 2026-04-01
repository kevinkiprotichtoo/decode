import { Firestore } from '@google-cloud/firestore';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger.js';
import type { TransactionRecord } from '../types/index.js';
import { config } from '../config/index.js';

export class FirestoreService {
    private db: Firestore;
    private collectionName: string;

    constructor() {
        this.db = new Firestore({
            projectId: config.gcp.projectId,
        });
        this.collectionName = config.firestore.collectionName;
    }

    /**
     * Save a transaction record to Firestore
     */
    async saveTransaction(transaction: Partial<TransactionRecord>): Promise<TransactionRecord> {
        try {
            const documentId = uuidv4();
            const record: TransactionRecord = {
                id: documentId,
                phoneNumber: transaction.phoneNumber || '',
                amount: transaction.amount || 0,
                status: transaction.status || 'pending',
                merchantRequestID: transaction.merchantRequestID || '',
                checkoutRequestID: transaction.checkoutRequestID || '',
                timestamp: new Date(),
                resultCode: transaction.resultCode,
                resultDesc: transaction.resultDesc,
                receiptNumber: transaction.receiptNumber,
            };

            await this.db.collection(this.collectionName).doc(documentId).set(record);

            logger.info('Transaction saved to Firestore: %s', documentId);
            return record;
        } catch (error) {
            logger.error('Failed to save transaction to Firestore:', error);
            throw error;
        }
    }

    /**
     * Get a transaction by ID
     */
    async getTransaction(transactionId: string): Promise<TransactionRecord | null> {
        try {
            const doc = await this.db
                .collection(this.collectionName)
                .doc(transactionId)
                .get();

            if (doc.exists) {
                return doc.data() as TransactionRecord;
            }

            return null;
        } catch (error) {
            logger.error('Failed to get transaction from Firestore:', error);
            throw error;
        }
    }

    /**
     * Update a transaction record
     */
    async updateTransaction(
        transactionId: string,
        updates: Partial<TransactionRecord>
    ): Promise<void> {
        try {
            await this.db
                .collection(this.collectionName)
                .doc(transactionId)
                .update(updates);

            logger.info('Transaction updated in Firestore: %s', transactionId);
        } catch (error) {
            logger.error('Failed to update transaction in Firestore:', error);
            throw error;
        }
    }

    /**
     * Query transactions by phone number
     */
    async getTransactionsByPhoneNumber(phoneNumber: string): Promise<TransactionRecord[]> {
        try {
            const snapshot = await this.db
                .collection(this.collectionName)
                .where('phoneNumber', '==', phoneNumber)
                .orderBy('timestamp', 'desc')
                .limit(100)
                .get();

            return snapshot.docs.map((doc) => doc.data() as TransactionRecord);
        } catch (error) {
            logger.error('Failed to query transactions from Firestore:', error);
            throw error;
        }
    }

    /**
     * Get transactions by checkout request ID
     */
    async getTransactionByCheckoutRequestID(
        checkoutRequestID: string
    ): Promise<TransactionRecord | null> {
        try {
            const snapshot = await this.db
                .collection(this.collectionName)
                .where('checkoutRequestID', '==', checkoutRequestID)
                .limit(1)
                .get();

            if (snapshot.docs.length > 0) {
                return snapshot.docs[0].data() as TransactionRecord;
            }

            return null;
        } catch (error) {
            logger.error('Failed to query transaction by checkout request ID:', error);
            throw error;
        }
    }

    /**
     * Get all transactions (with pagination)
     */
    async getAllTransactions(
        limit: number = 50,
        offset: number = 0
    ): Promise<TransactionRecord[]> {
        try {
            const snapshot = await this.db
                .collection(this.collectionName)
                .orderBy('timestamp', 'desc')
                .offset(offset)
                .limit(limit)
                .get();

            return snapshot.docs.map((doc) => doc.data() as TransactionRecord);
        } catch (error) {
            logger.error('Failed to get all transactions from Firestore:', error);
            throw error;
        }
    }
}

export default FirestoreService;
