import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

console.log('API Base URL:', api.defaults.baseURL);

export const getPublicProfile = async (qrId: string) => {
  const response = await api.get(`/public/profile/${qrId}`);
  return response.data;
};

export default api;
