import React from 'react';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import App from './App.jsx';

const init = async (socket) => {
  return (
    <MantineProvider>
      <App />
    </MantineProvider>
  );
};

export default init;
