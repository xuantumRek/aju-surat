import apiClient from './client';

export const listLetterTypes = async () => {
  const response = await apiClient.get('/letter-types');
  return response.data;
};

export const getLetterType = async (id) => {
  const response = await apiClient.get(`/letter-types/${id}`);
  return response.data;
};