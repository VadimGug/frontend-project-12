import { create } from 'zustand';

export const defaultChannelId = '1';

const useUiStore = create((set) => ({
  currentChannelId: defaultChannelId,
  modalInfo: { type: null, channelId: null },
  setCurrentChannelId: (id) => set({ currentChannelId: id }),
  openModal: (type, channelId = null) => set({ modalInfo: { type, channelId } }),
  closeModal: () => set({ modalInfo: { type: null, channelId: null } }),
}));

export default useUiStore;
