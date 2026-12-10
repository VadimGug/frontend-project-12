import React from 'react';
import * as Sentry from '@sentry/react';
import i18next from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import filter from 'leo-profanity';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import App from './App.jsx';
import SocketContext from './context/SocketContext.js';
import { createAuthStore, AuthStoreContext } from './store/authStore.js';
import { createUiStore, UiStoreContext } from './store/uiStore.js';
import ru from './locales/ru.js';

const init = async (socket) => {
  if (import.meta.env.VITE_SENTRY_DSN) {
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN,
      integrations: [
        Sentry.browserTracingIntegration(),
      ],
      tracesSampleRate: 1.0,
    });
  }

  filter.add(filter.getDictionary('en'));
  filter.add(filter.getDictionary('ru'));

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
  const authStore = createAuthStore();
  const uiStore = createUiStore();

  return (
    <Sentry.ErrorBoundary fallback={<p>Произошла ошибка</p>}>
      <AuthStoreContext.Provider value={authStore}>
        <UiStoreContext.Provider value={uiStore}>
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
        </UiStoreContext.Provider>
      </AuthStoreContext.Provider>
    </Sentry.ErrorBoundary>
  );
};

export default init;
