import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import filter from 'leo-profanity';
import {
  Container,
  Group,
  Button,
  ActionIcon,
  Menu,
  Grid,
  Stack,
  Text,
  Paper,
  ScrollArea,
  TextInput,
  Center,
  Loader,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import useAuthStore from '../store/authStore.js';
import useUiStore, { defaultChannelId } from '../store/uiStore.js';
import { useSocket } from '../context/SocketContext.js';
import { fetchChannels, fetchMessages, sendMessage } from '../api/chatApi.js';
import ChannelModals from '../components/ChannelModals.jsx';

const ChatPage = () => {
  const { t } = useTranslation();
  const token = useAuthStore((state) => state.token);
  const username = useAuthStore((state) => state.username);
  const currentChannelId = useUiStore((state) => state.currentChannelId);
  const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId);
  const openModal = useUiStore((state) => state.openModal);
  const modalType = useUiStore((state) => state.modalInfo.type);

  const socket = useSocket();
  const queryClient = useQueryClient();
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const currentChannelIdRef = useRef(currentChannelId);

  useEffect(() => {
    currentChannelIdRef.current = currentChannelId;
  }, [currentChannelId]);

  const {
    data: channels = [],
    isLoading: isChannelsLoading,
    isError: isChannelsError,
  } = useQuery({
    queryKey: ['channels'],
    queryFn: () => fetchChannels(token),
  });

  const {
    data: messages = [],
    isLoading: isMessagesLoading,
    isError: isMessagesError,
  } = useQuery({
    queryKey: ['messages'],
    queryFn: () => fetchMessages(token),
  });

  useEffect(() => {
    if (isChannelsError || isMessagesError) {
      notifications.show({
        color: 'red',
        message: t('notifications.dataLoadError'),
      });
    }
  }, [isChannelsError, isMessagesError, t]);

  const activeChannel = channels.find((ch) => ch.id === currentChannelId) || channels[0];
  const activeChannelId = activeChannel?.id || currentChannelId;
  const currentMessages = messages.filter((msg) => msg.channelId === activeChannelId);

  const form = useForm({
    initialValues: {
      body: '',
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: (newMessage) => sendMessage({ token, message: newMessage }),
    onSuccess: (createdMessage) => {
      form.reset();
      queryClient.setQueryData(['messages'], (oldMessages = []) => {
        if (oldMessages.some((msg) => msg.id === createdMessage.id)) {
          return oldMessages;
        }
        return [...oldMessages, createdMessage];
      });
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    },
    onError: () => {
      notifications.show({
        color: 'red',
        message: t('notifications.networkError'),
      });
    },
  });

  useEffect(() => {
    if (!socket) return undefined;

    const handleNewMessage = (payload) => {
      queryClient.setQueryData(['messages'], (old = []) => (
        old.some((msg) => msg.id === payload.id) ? old : [...old, payload]
      ));
    };

    const handleNewChannel = (payload) => {
      queryClient.setQueryData(['channels'], (old = []) => (
        old.some((ch) => ch.id === payload.id) ? old : [...old, payload]
      ));
    };

    const handleRenameChannel = (payload) => {
      queryClient.setQueryData(['channels'], (old = []) => (
        old.map((ch) => (ch.id === payload.id ? payload : ch))
      ));
    };

    const handleRemoveChannel = ({ id }) => {
      queryClient.setQueryData(['channels'], (old = []) => (
        old.filter((ch) => ch.id !== id)
      ));
      queryClient.setQueryData(['messages'], (old = []) => (
        old.filter((msg) => msg.channelId !== id)
      ));
      if (currentChannelIdRef.current === id) {
        setCurrentChannelId(defaultChannelId);
      }
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('newChannel', handleNewChannel);
    socket.on('renameChannel', handleRenameChannel);
    socket.on('removeChannel', handleRemoveChannel);

    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('newChannel', handleNewChannel);
      socket.off('renameChannel', handleRenameChannel);
      socket.off('removeChannel', handleRemoveChannel);
    };
  }, [socket, queryClient, setCurrentChannelId]);

  useEffect(() => {
    if (!isChannelsLoading && !isMessagesLoading && !modalType) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }, [activeChannelId, isChannelsLoading, isMessagesLoading, modalType]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages.length]);

  const handleSubmit = ({ body }) => {
    const trimmed = body.trim();
    if (!trimmed) return;

    sendMessageMutation.mutate({
      body: filter.clean(trimmed),
      channelId: activeChannelId,
      username,
    });
  };

  if (isChannelsLoading || isMessagesLoading) {
    return (
      <Center h="100vh">
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <Container fluid p="md" h="calc(100vh - 60px)" style={{ overflow: 'hidden' }}>
      <Paper
        withBorder
        shadow="sm"
        radius="md"
        h="100%"
        style={{ overflow: 'hidden' }}
      >
        <Grid h="100%" gutter={0} styles={{ inner: { height: '100%' } }}>
          {/* Левая колонка: список каналов */}
          <Grid.Col
            span={{ base: 4, sm: 3 }}
            h="100%"
            style={{
              borderRight: '1px solid var(--mantine-color-gray-3)',
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
            }}
          >
            <Stack p="md" gap="xs" h="100%" style={{ minHeight: 0 }}>
              <Group justify="space-between">
                <Text fw={700} size="sm" c="dimmed">
                  {t('chat.channelsTitle')}
                </Text>
                <Button
                  variant="subtle"
                  size="xs"
                  onClick={() => openModal('adding')}
                >
                  +
                </Button>
              </Group>

              <ScrollArea style={{ flex: 1, minHeight: 0 }}>
                <Stack gap={4}>
                  {channels.map((channel) => (
                    <Group key={channel.id} gap={4} wrap="nowrap">
                      <Button
                        fullWidth
                        justify="flex-start"
                        leftSection="#"
                        variant={channel.id === activeChannelId ? 'filled' : 'subtle'}
                        color={channel.id === activeChannelId ? 'blue' : 'gray'}
                        onClick={() => setCurrentChannelId(channel.id)}
                        style={{ flex: 1, minWidth: 0 }}
                      >
                        <Text truncate="end" size="sm">
                          {channel.name}
                        </Text>
                      </Button>
                      {channel.removable && (
                        <Menu position="bottom-end" withinPortal>
                          <Menu.Target>
                            <ActionIcon
                              variant="subtle"
                              color="gray"
                              aria-label={t('chat.channelMenuLabel')}
                            >
                              ⋮
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            <Menu.Item
                              color="red"
                              onClick={() => openModal('removing', channel.id)}
                            >
                              {t('chat.removeChannel')}
                            </Menu.Item>
                            <Menu.Item
                              onClick={() => openModal('renaming', channel.id)}
                            >
                              {t('chat.renameChannel')}
                            </Menu.Item>
                          </Menu.Dropdown>
                        </Menu>
                      )}
                    </Group>
                  ))}
                </Stack>
              </ScrollArea>
            </Stack>
          </Grid.Col>

          {/* Правая колонка: сообщения и форма */}
          <Grid.Col
            span={{ base: 8, sm: 9 }}
            h="100%"
            style={{
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
            }}
          >
            <Stack h="100%" justify="space-between" p="md" style={{ minHeight: 0 }}>
              <div>
                <Text fw={700} truncate="end">
                  {`# ${activeChannel?.name || ''}`}
                </Text>
                <Text size="xs" c="dimmed">
                  {t('chat.messagesCount', { count: currentMessages.length })}
                </Text>
              </div>

              <ScrollArea style={{ flex: 1, minHeight: 0 }}>
                <Stack gap="xs">
                  {currentMessages.map((msg) => (
                    <div key={msg.id} style={{ overflowWrap: 'anywhere' }}>
                      <Text span fw={700}>
                        {`${msg.username}: `}
                      </Text>
                      <Text span>{msg.body}</Text>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </Stack>
              </ScrollArea>

              <form onSubmit={form.onSubmit(handleSubmit)}>
                <Group gap="xs">
                  <TextInput
                  ref={inputRef}
                    autoFocus
                    placeholder={t('chat.messagePlaceholder')}
                    aria-label={t('chat.messageAriaLabel')}
                    style={{ flex: 1 }}
                    disabled={sendMessageMutation.isPending}
                    {...form.getInputProps('body')}
                  />
                  <Button
                    type="submit"
                    loading={sendMessageMutation.isPending}
                    disabled={!form.values.body.trim()}
                  >
                    {t('chat.send')}
                  </Button>
                </Group>
              </form>
            </Stack>
          </Grid.Col>
        </Grid>
      </Paper>

      <ChannelModals channels={channels} />
    </Container>
  );
};

export default ChatPage;
