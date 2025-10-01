import apiClient from './client';
import type { Loan, PaginatedResponse } from '../types';

export const loansApi = {
  // Get all loans with pagination and filters
  getLoans: async (params?: {
    page?: number;
    limit?: number;
    memberId?: string;
    groupId?: string;
    status?: string;
    loanType?: string;
  }): Promise<PaginatedResponse<Loan>> => {
    const response = await apiClient.get<PaginatedResponse<Loan>>('/loans', {
      params,
    });
    return response.data;
  },

  // Get loan by ID
  getLoan: async (id: string): Promise<Loan> => {
    const response = await apiClient.get<Loan>(`/loans/${id}`);
    return response.data;
  },

  // Create loan application
  createLoan: async (data: Partial<Loan>): Promise<Loan> => {
    const response = await apiClient.post<Loan>('/loans', data);
    return response.data;
  },

  // Update loan application
  updateLoan: async (id: string, data: Partial<Loan>): Promise<Loan> => {
    const response = await apiClient.patch<Loan>(`/loans/${id}`, data);
    return response.data;
  },

  // Submit loan for review
  submitLoan: async (id: string): Promise<Loan> => {
    const response = await apiClient.post<Loan>(`/loans/${id}/submit`);
    return response.data;
  },

  // Approve loan
  approveLoan: async (
    id: string,
    data: {
      approvedAmount: number;
      approvedTerm: number;
      approvedRate: number;
      conditions?: string;
      notes?: string;
    }
  ): Promise<Loan> => {
    const response = await apiClient.post<Loan>(`/loans/${id}/approve`, data);
    return response.data;
  },

  // Reject loan
  rejectLoan: async (id: string, reason: string, notes?: string): Promise<Loan> => {
    const response = await apiClient.post<Loan>(`/loans/${id}/reject`, {
      reason,
      notes,
    });
    return response.data;
  },

  // Disburse loan
  disburseLoan: async (
    id: string,
    data: {
      disbursementAccountId: string;
      disbursementMethod: string;
      paymentProviderId?: string;
      notes?: string;
    }
  ): Promise<Loan> => {
    const response = await apiClient.post<Loan>(`/loans/${id}/disburse`, data);
    return response.data;
  },

  // Record loan repayment
  recordRepayment: async (
    id: string,
    data: {
      amount: number;
      paymentDate: string;
      paymentMethod: string;
      paymentProviderId?: string;
      externalReference?: string;
    }
  ): Promise<void> => {
    await apiClient.post(`/loans/${id}/repayment`, data);
  },

  // Get loan schedule
  getSchedule: async (id: string): Promise<any> => {
    const response = await apiClient.get(`/loans/${id}/schedule`);
    return response.data;
  },

  // Restructure loan
  restructureLoan: async (
    id: string,
    data: {
      newTermMonths: number;
      newInterestRate: number;
      reason: string;
    }
  ): Promise<Loan> => {
    const response = await apiClient.post<Loan>(`/loans/${id}/restructure`, data);
    return response.data;
  },

  // Write off loan
  writeOffLoan: async (
    id: string,
    data: {
      writeoffAmount: number;
      reason: string;
      approvalReference: string;
    }
  ): Promise<Loan> => {
    const response = await apiClient.post<Loan>(`/loans/${id}/writeoff`, data);
    return response.data;
  },

  // Get loan statistics
  getStatistics: async (): Promise<{
    total: number;
    active: number;
    disbursed: number;
    paidOff: number;
    defaulted: number;
    totalDisbursed: number;
    totalOutstanding: number;
    portfolioAtRisk: number;
    parPercentage: number;
  }> => {
    const response = await apiClient.get('/loans/statistics');
    return response.data;
  },
};