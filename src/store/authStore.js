import { createContext, useContext } from 'react';
import { createStore, useStore } from 'zustand';

export const createAuthStore = () => {
  const savedData = JSON.parse(localStorage.getItem('userId') || 'null');

  return createStore((set) => ({
    token: savedData?.token || null,
    username: savedData?.username || null,
    logIn: ({ token, username }) => {
      localStorage.setItem('userId', JSON.stringify({ token, username }));
      set({ token, username });
    },
    logOut: () => {
      localStorage.removeItem('userId');
      set({ token: null, username: null });
    },
  }));
};

export const AuthStoreContext = createContext(null);

const useAuthStore = (selector) => {
  const store = useContext(AuthStoreContext);
  return useStore(store, selector);
};

export default useAuthStore;
