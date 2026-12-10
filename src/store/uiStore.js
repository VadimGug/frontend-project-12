import { createContext, useContext } from 'react';
import { createStore, useStore } from 'zustand';

export const defaultChannelId = '1';

export const createUiStore = () => createStore((set) => ({
  currentChannelId: defaultChannelId,
  modalInfo: { type: null, channelId: null },
  setCurrentChannelId: (id) => set({ currentChannelId: id }),
  openModal: (type, channelId = null) => set({ modalInfo: { type, channelId } }),
  closeModal: () => set({ modalInfo: { type: null, channelId: null } }),
}));

export const UiStoreContext = createContext(null);

const useUiStore = (selector) => {
  const store = useContext(UiStoreContext);
  return useStore(store, selector);
};

export default useUiStore;
