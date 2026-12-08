import axios from 'axios';

const getAuthHeader = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export const fetchChannels = async (token) => {
  const { data } = await axios.get('/api/v1/channels', getAuthHeader(token));
  return data;
};

export const fetchMessages = async (token) => {
  const { data } = await axios.get('/api/v1/messages', getAuthHeader(token));
  return data;
};

export const sendMessage = async ({ token, message }) => {
  const { data } = await axios.post('/api/v1/messages', message, getAuthHeader(token));
  return data;
};
