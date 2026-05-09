import apiClient from './client';

export const submitRequest = async (formData) => {
  const response = await apiClient.post('/requests', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const trackRequest = async (requestNumber) => {
  const response = await apiClient.get(`/requests/${requestNumber}/track`);
  return response.data;
};