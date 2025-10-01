import apiClient from './client';
import type { Account, AccountStatistics, PaginatedResponse } from '../types';

export const accountsApi = {
  // Get all accounts with pagination and filters
  getAccounts: async (params?: {
    page?: number;
    limit?: number;
    memberId?: string;
    groupId?: string;
    accountType?: string;
    status?: string;
    search?: string;
  }): Promise<PaginatedResponse<Account>> => {
    const response = await apiClient.get<PaginatedResponse<Account>>('/accounts', {
      params,
    });
    return response.data;
  },

  // Get account by ID
  getAccount: async (id: string): Promise<Account> => {
    const response = await apiClient.get<Account>(`/accounts/${id}`);
    return response.data;
  },

  // Get account by account number
  getAccountByNumber: async (accountNumber: string): Promise<Account> => {
    const response = await apiClient.get<Account>(`/accounts/number/${accountNumber}`);
    return response.data;
  },

  // Create new account
  createAccount: async (data: Partial<Account>): Promise<Account> => {
    const response = await apiClient.post<Account>('/accounts', data);
    return response.data;
  },

  // Update account
  updateAccount: async (id: string, data: Partial<Account>): Promise<Account> => {
    const response = await apiClient.patch<Account>(`/accounts/${id}`, data);
    return response.data;
  },

  // Update account status
  updateAccountStatus: async (id: string, status: string): Promise<Account> => {
    const response = await apiClient.patch<Account>(`/accounts/${id}/status`, { status });
    return response.data;
  },

  // Get account balance
  getBalance: async (id: string): Promise<{ balance: number; availableBalance: number }> => {
    const response = await apiClient.get<{ balance: number; availableBalance: number }>(
      `/accounts/${id}/balance`
    );
    return response.data;
  },

  // Get account statement
  getStatement: async (
    id: string,
    params?: {
      startDate?: string;
      endDate?: string;
      limit?: number;
    }
  ): Promise<any> => {
    const response = await apiClient.get(`/accounts/${id}/statement`, { params });
    return response.data;
  },

  // Get account statistics
  getStatistics: async (): Promise<AccountStatistics> => {
    const response = await apiClient.get<AccountStatistics>('/accounts/statistics');
    return response.data;
  },
};