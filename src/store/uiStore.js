import { create } from 'zustand';

const defaultChannelId = '1';

const useUiStore = create((set) => ({
  currentChannelId: defaultChannelId,
  setCurrentChannelId: (id) => set({ currentChannelId: id }),
}));

export default useUiStore;
