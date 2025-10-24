import api from './api';

export const getGyms = async () => {
  const response = await api.get('/gyms');
  return response.data;
};

export const getNearbyGyms = async (latitude, longitude, maxDistance = 10000) => {
  const response = await api.get('/gyms/nearby', {
    params: { latitude, longitude, maxDistance }
  });
  return response.data;
};

export const getGymById = async (id) => {
  const response = await api.get(`/gyms/${id}`);
  return response.data;
};

export const createGym = async (gymData) => {
  const response = await api.post('/gyms', gymData);
  return response.data;
};

export const updateGym = async (id, gymData) => {
  const response = await api.put(`/gyms/${id}`, gymData);
  return response.data;
};

export const deleteGym = async (id) => {
  const response = await api.delete(`/gyms/${id}`);
  return response.data;
};

export const getManagerGyms = async () => {
  const response = await api.get('/gyms/manager/my-gyms');
  return response.data;
};
