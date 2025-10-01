import apiClient from './client';
import type { Group, PaginatedResponse } from '../types';

export const groupsApi = {
  // Get all groups with pagination and filters
  getGroups: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<PaginatedResponse<Group>> => {
    const response = await apiClient.get<PaginatedResponse<Group>>('/groups', {
      params,
    });
    return response.data;
  },

  // Get group by ID
  getGroup: async (id: string): Promise<Group> => {
    const response = await apiClient.get<Group>(`/groups/${id}`);
    return response.data;
  },

  // Get group by group number
  getGroupByNumber: async (groupNumber: string): Promise<Group> => {
    const response = await apiClient.get<Group>(`/groups/number/${groupNumber}`);
    return response.data;
  },

  // Create new group
  createGroup: async (data: Partial<Group>): Promise<Group> => {
    const response = await apiClient.post<Group>('/groups', data);
    return response.data;
  },

  // Update group
  updateGroup: async (id: string, data: Partial<Group>): Promise<Group> => {
    const response = await apiClient.patch<Group>(`/groups/${id}`, data);
    return response.data;
  },

  // Update group status
  updateGroupStatus: async (id: string, status: string): Promise<Group> => {
    const response = await apiClient.patch<Group>(`/groups/${id}/status`, { status });
    return response.data;
  },

  // Add member to group
  addMember: async (groupId: string, memberId: string, role: string): Promise<void> => {
    await apiClient.post(`/groups/${groupId}/members`, { memberId, role });
  },

  // Remove member from group
  removeMember: async (groupId: string, memberId: string): Promise<void> => {
    await apiClient.delete(`/groups/${groupId}/members/${memberId}`);
  },

  // Get group statistics
  getStatistics: async (): Promise<{
    total: number;
    active: number;
    inactive: number;
    dissolved: number;
    totalMembers: number;
    averageMembersPerGroup: number;
  }> => {
    const response = await apiClient.get('/groups/statistics');
    return response.data;
  },
};