import React from 'react';
import i18next from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import App from './App.jsx';
import SocketContext from './context/SocketContext.js';
import ru from './locales/ru.js';

const init = async (socket) => {
  const i18n = i18next.createInstance();
  await i18n
    .use(initReactI18next)
    .init({
      resources: { ru },
      fallbackLng: 'ru',
      lng: 'ru',
      interpolation: {
        escapeValue: false,
      },
    });

  const queryClient = new QueryClient();

  return (
    <I18nextProvider i18n={i18n}>
      <SocketContext.Provider value={socket}>
        <QueryClientProvider client={queryClient}>
          <MantineProvider>
            <Notifications position="top-right" />
            <App />
          </MantineProvider>
        </QueryClientProvider>
      </SocketContext.Provider>
    </I18nextProvider>
  );
};

export default init;
