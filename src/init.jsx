import React from 'react';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@mantine/core/styles.css';
import App from './App.jsx';
import SocketContext from './context/SocketContext.js';

const init = async (socket) => {
  const queryClient = new QueryClient();

  return (
    <SocketContext.Provider value={socket}>
      <QueryClientProvider client={queryClient}>
        <MantineProvider>
          <App />
        </MantineProvider>
      </QueryClientProvider>
    </SocketContext.Provider>
  );
};

export default init;
