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

export const addChannel = async ({ token, name }) => {
  const { data } = await axios.post('/api/v1/channels', { name }, getAuthHeader(token));
  return data;
};

export const renameChannel = async ({ token, id, name }) => {
  const { data } = await axios.patch(`/api/v1/channels/${id}`, { name }, getAuthHeader(token));
  return data;
};

export const removeChannel = async ({ token, id }) => {
  const { data } = await axios.delete(`/api/v1/channels/${id}`, getAuthHeader(token));
  return data;
};
