import React, { useEffect, useRef } from 'react';
import filter from 'leo-profanity';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Modal,
  TextInput,
  Button,
  Group,
  Text,
  Stack,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import useAuthStore from '../store/authStore.js';
import useUiStore, { defaultChannelId } from '../store/uiStore.js';
import { addChannel, renameChannel, removeChannel } from '../api/chatApi.js';

const getChannelValidation = (existingNames, t) => ({
  name: (value) => {
    const trimmed = value.trim();
    if (trimmed.length < 3 || trimmed.length > 20) {
      return t('validation.channelLength');
    }
    if (existingNames.includes(trimmed)) {
      return t('validation.channelUnique');
    }
    return null;
  },
});

const AddChannelModal = ({ channels, onClose }) => {
  const { t } = useTranslation();
  const token = useAuthStore((state) => state.token);
  const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId);
  const queryClient = useQueryClient();
  const inputRef = useRef(null);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const existingNames = channels.map((ch) => ch.name);

  const form = useForm({
    initialValues: { name: '' },
    validate: getChannelValidation(existingNames, t),
  });

  const mutation = useMutation({
    mutationFn: ({ name }) => addChannel({ token, name: filter.clean(name.trim()) }),
    onSuccess: (createdChannel) => {
      queryClient.setQueryData(['channels'], (old = []) => (
        old.some((ch) => ch.id === createdChannel.id) ? old : [...old, createdChannel]
      ));
      setCurrentChannelId(createdChannel.id);
      notifications.show({
        color: 'green',
        message: t('notifications.channelCreated'),
      });
      onClose();
    },
    onError: () => {
      notifications.show({
        color: 'red',
        message: t('notifications.networkError'),
      });
    },
  });

  return (
    <Modal opened onClose={onClose} title={t('modals.addTitle')} centered>
      <form onSubmit={form.onSubmit((values) => mutation.mutate(values))}>
        <Stack>
          <TextInput
            ref={inputRef}
            label={t('modals.channelNameLabel')}
            aria-label={t('modals.channelNameLabel')}
            disabled={mutation.isPending}
            {...form.getInputProps('name')}
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={onClose} disabled={mutation.isPending}>
              {t('modals.cancel')}
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              {t('modals.submit')}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
};

const RenameChannelModal = ({ channels, channelId, onClose }) => {
  const { t } = useTranslation();
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  const inputRef = useRef(null);

  const targetChannel = channels.find((ch) => ch.id === channelId);
  const existingNames = channels
    .filter((ch) => ch.id !== channelId)
    .map((ch) => ch.name);

  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);
  }, []);

  const form = useForm({
    initialValues: { name: targetChannel?.name || '' },
    validate: getChannelValidation(existingNames, t),
  });

  const mutation = useMutation({
    mutationFn: ({ name }) => renameChannel({ token, id: channelId, name: filter.clean(name.trim()) }),
    onSuccess: (updatedChannel) => {
      queryClient.setQueryData(['channels'], (old = []) => (
        old.map((ch) => (ch.id === updatedChannel.id ? updatedChannel : ch))
      ));
      notifications.show({
        color: 'green',
        message: t('notifications.channelRenamed'),
      });
      onClose();
    },
    onError: () => {
      notifications.show({
        color: 'red',
        message: t('notifications.networkError'),
      });
    },
  });

  return (
    <Modal opened onClose={onClose} title={t('modals.renameTitle')} centered>
      <form onSubmit={form.onSubmit((values) => mutation.mutate(values))}>
        <Stack>
          <TextInput
            ref={inputRef}
            label={t('modals.channelNameLabel')}
            aria-label={t('modals.channelNameLabel')}
            disabled={mutation.isPending}
            {...form.getInputProps('name')}
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={onClose} disabled={mutation.isPending}>
              {t('modals.cancel')}
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              {t('modals.submit')}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
};

const RemoveChannelModal = ({ channelId, onClose }) => {
  const { t } = useTranslation();
  const token = useAuthStore((state) => state.token);
  const currentChannelId = useUiStore((state) => state.currentChannelId);
  const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => removeChannel({ token, id: channelId }),
    onSuccess: () => {
      queryClient.setQueryData(['channels'], (old = []) => (
        old.filter((ch) => ch.id !== channelId)
      ));
      queryClient.setQueryData(['messages'], (old = []) => (
        old.filter((msg) => msg.channelId !== channelId)
      ));
      if (currentChannelId === channelId) {
        setCurrentChannelId(defaultChannelId);
      }
      notifications.show({
        color: 'green',
        message: t('notifications.channelRemoved'),
      });
      onClose();
    },
    onError: () => {
      notifications.show({
        color: 'red',
        message: t('notifications.networkError'),
      });
    },
  });

  return (
    <Modal opened onClose={onClose} title={t('modals.removeTitle')} centered>
      <Stack>
        <Text>{t('modals.confirmRemove')}</Text>
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose} disabled={mutation.isPending}>
            {t('modals.cancel')}
          </Button>
          <Button
            color="red"
            onClick={() => mutation.mutate()}
            loading={mutation.isPending}
          >
            {t('modals.remove')}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};

const ChannelModals = ({ channels }) => {
  const modalInfo = useUiStore((state) => state.modalInfo);
  const closeModal = useUiStore((state) => state.closeModal);

  if (modalInfo.type === 'adding') {
    return <AddChannelModal channels={channels} onClose={closeModal} />;
  }
  if (modalInfo.type === 'renaming') {
    return (
      <RenameChannelModal
        channels={channels}
        channelId={modalInfo.channelId}
        onClose={closeModal}
      />
    );
  }
  if (modalInfo.type === 'removing') {
    return <RemoveChannelModal channelId={modalInfo.channelId} onClose={closeModal} />;
  }
  return null;
};

export default ChannelModals;
