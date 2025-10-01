import apiClient from './client';
import type { Transaction, PaginatedResponse } from '../types';

export const transactionsApi = {
  // Get all transactions with pagination and filters
  getTransactions: async (params?: {
    page?: number;
    limit?: number;
    accountId?: string;
    memberId?: string;
    transactionType?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<PaginatedResponse<Transaction>> => {
    const response = await apiClient.get<PaginatedResponse<Transaction>>('/transactions', {
      params,
    });
    return response.data;
  },

  // Get transaction by ID
  getTransaction: async (id: string): Promise<Transaction> => {
    const response = await apiClient.get<Transaction>(`/transactions/${id}`);
    return response.data;
  },

  // Process deposit
  deposit: async (data: {
    accountId: string;
    amount: number;
    currencyId: string;
    paymentMethod: string;
    description?: string;
    referenceNumber?: string;
  }): Promise<Transaction> => {
    const response = await apiClient.post<Transaction>('/transactions/deposit', data);
    return response.data;
  },

  // Process withdrawal
  withdrawal: async (data: {
    accountId: string;
    amount: number;
    currencyId: string;
    paymentMethod: string;
    description?: string;
  }): Promise<Transaction> => {
    const response = await apiClient.post<Transaction>('/transactions/withdrawal', data);
    return response.data;
  },

  // Process transfer
  transfer: async (data: {
    fromAccountId: string;
    toAccountId: string;
    amount: number;
    currencyId: string;
    description?: string;
  }): Promise<Transaction> => {
    const response = await apiClient.post<Transaction>('/transactions/transfer', data);
    return response.data;
  },

  // Reverse transaction
  reverseTransaction: async (id: string, reason: string): Promise<Transaction> => {
    const response = await apiClient.post<Transaction>(`/transactions/${id}/reverse`, {
      reason,
    });
    return response.data;
  },
};