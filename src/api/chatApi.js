import axios from 'axios';
import routes from './routes.js';

const getAuthHeader = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export const fetchChannels = async (token) => {
  const { data } = await axios.get(routes.channelsPath(), getAuthHeader(token));
  return data;
};

export const fetchMessages = async (token) => {
  const { data } = await axios.get(routes.messagesPath(), getAuthHeader(token));
  return data;
};

export const sendMessage = async ({ token, message }) => {
  const { data } = await axios.post(routes.messagesPath(), message, getAuthHeader(token));
  return data;
};

export const addChannel = async ({ token, name }) => {
  const { data } = await axios.post(routes.channelsPath(), { name }, getAuthHeader(token));
  return data;
};

export const renameChannel = async ({ token, id, name }) => {
  const { data } = await axios.patch(routes.channelPath(id), { name }, getAuthHeader(token));
  return data;
};

export const removeChannel = async ({ token, id }) => {
  const { data } = await axios.delete(routes.channelPath(id), getAuthHeader(token));
  return data;
};
