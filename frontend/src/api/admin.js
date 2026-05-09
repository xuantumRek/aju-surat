import apiClient from './client';

export const getStats = async () => {
  const response = await apiClient.get('/admin/stats');
  return response.data;
};

export const listRequests = async (status = '', page = 1) => {
  const params = { page };
  if (status) params.status = status;
  const response = await apiClient.get('/admin/requests', { params });
  return response.data;
};

export const getRequestDetail = async (id) => {
  const response = await apiClient.get(`/admin/requests/${id}`);
  return response.data;
};

export const verifyRequest = async (id, notes = '') => {
  const response = await apiClient.post(`/admin/requests/${id}/verify`, { notes });
  return response.data;
};

export const rejectRequest = async (id, notes) => {
  const response = await apiClient.post(`/admin/requests/${id}/reject`, { notes });
  return response.data;
};

export const approveRequest = async (id) => {
  const response = await apiClient.post(`/admin/requests/${id}/approve`);
  return response.data;
};