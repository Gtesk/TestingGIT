import api from './api';

export const getCreditPackages = async () => {
  const response = await api.get('/credits/packages');
  return response.data;
};

export const purchaseCredits = async (packageType, paymentMethodId) => {
  const response = await api.post('/credits/purchase', {
    packageType,
    paymentMethodId
  });
  return response.data;
};

export const getUserCredits = async () => {
  const response = await api.get('/credits/balance');
  return response.data;
};

export const getTransactionHistory = async () => {
  const response = await api.get('/credits/transactions');
  return response.data;
};
