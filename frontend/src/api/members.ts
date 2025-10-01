import apiClient from './client';
import type { Member, MemberStatistics, PaginatedResponse } from '../types';

export const membersApi = {
  // Get all members with pagination and filters
  getMembers: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<PaginatedResponse<Member>> => {
    const response = await apiClient.get<PaginatedResponse<Member>>('/members', {
      params,
    });
    return response.data;
  },

  // Get member by ID
  getMember: async (id: string): Promise<Member> => {
    const response = await apiClient.get<Member>(`/members/${id}`);
    return response.data;
  },

  // Get member by member number
  getMemberByNumber: async (memberNumber: string): Promise<Member> => {
    const response = await apiClient.get<Member>(`/members/number/${memberNumber}`);
    return response.data;
  },

  // Create new member
  createMember: async (data: Partial<Member>): Promise<Member> => {
    const response = await apiClient.post<Member>('/members', data);
    return response.data;
  },

  // Update member
  updateMember: async (id: string, data: Partial<Member>): Promise<Member> => {
    const response = await apiClient.patch<Member>(`/members/${id}`, data);
    return response.data;
  },

  // Update member status
  updateMemberStatus: async (id: string, status: string): Promise<Member> => {
    const response = await apiClient.patch<Member>(`/members/${id}/status`, { status });
    return response.data;
  },

  // Verify member KYC
  verifyKyc: async (id: string): Promise<Member> => {
    const response = await apiClient.post<Member>(`/members/${id}/verify-kyc`);
    return response.data;
  },

  // Delete member (soft delete)
  deleteMember: async (id: string): Promise<void> => {
    await apiClient.delete(`/members/${id}`);
  },

  // Get member statistics
  getStatistics: async (): Promise<MemberStatistics> => {
    const response = await apiClient.get<MemberStatistics>('/members/statistics');
    return response.data;
  },
};