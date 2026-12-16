import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as yup from 'yup';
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
import filter from 'leo-profanity';
import useAuthStore from '../store/authStore.js';
import useUiStore, { defaultChannelId } from '../store/uiStore.js';
import { addChannel, renameChannel, removeChannel } from '../api/chatApi.js';
import yupResolver from '../utils/yupResolver.js';

const ChannelFormModal = ({
  title,
  initialName,
  existingNames,
  selectOnFocus = false,
  mutationFn,
  onSuccess,
  onClose,
}) => {
  const { t } = useTranslation();
  const inputRef = useRef(null);

  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.focus();
      if (selectOnFocus) {
        inputRef.current?.select();
      }
    }, 0);
  }, [selectOnFocus]);

  const validationSchema = yup.object().shape({
    name: yup
      .string()
      .trim()
      .required(t('validation.channelLength'))
      .min(3, t('validation.channelLength'))
      .max(20, t('validation.channelLength'))
      .notOneOf(existingNames, t('validation.channelUnique')),
  });

  const form = useForm({
    initialValues: { name: initialName },
    validate: yupResolver(validationSchema),
  });

  const mutation = useMutation({
    mutationFn,
    onSuccess: (data) => {
      onSuccess(data);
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
    <Modal opened onClose={onClose} title={title} centered>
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

const AddChannelModal = ({ channels, onClose }) => {
  const { t } = useTranslation();
  const token = useAuthStore((state) => state.token);
  const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId);
  const queryClient = useQueryClient();

  return (
    <ChannelFormModal
      title={t('modals.addTitle')}
      initialName=""
      existingNames={channels.map((ch) => ch.name)}
      mutationFn={({ name }) => addChannel({ token, name: filter.clean(name.trim()) })}
      onSuccess={(createdChannel) => {
        queryClient.setQueryData(['channels'], (old = []) => (
          old.some((ch) => ch.id === createdChannel.id) ? old : [...old, createdChannel]
        ));
        setCurrentChannelId(createdChannel.id);
        notifications.show({ color: 'green', message: t('notifications.channelCreated') });
      }}
      onClose={onClose}
    />
  );
};

const RenameChannelModal = ({ channels, channelId, onClose }) => {
  const { t } = useTranslation();
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  const targetChannel = channels.find((ch) => ch.id === channelId);

  return (
    <ChannelFormModal
      title={t('modals.renameTitle')}
      initialName={targetChannel?.name || ''}
      existingNames={channels.filter((ch) => ch.id !== channelId).map((ch) => ch.name)}
      selectOnFocus
      mutationFn={({ name }) => renameChannel({ token, id: channelId, name: filter.clean(name.trim()) })}
      onSuccess={(updatedChannel) => {
        queryClient.setQueryData(['channels'], (old = []) => (
          old.map((ch) => (ch.id === updatedChannel.id ? updatedChannel : ch))
        ));
        notifications.show({ color: 'green', message: t('notifications.channelRenamed') });
      }}
      onClose={onClose}
    />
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
      notifications.show({ color: 'green', message: t('notifications.channelRemoved') });
      onClose();
    },
    onError: () => {
      notifications.show({ color: 'red', message: t('notifications.networkError') });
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
          <Button color="red" onClick={() => mutation.mutate()} loading={mutation.isPending}>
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
