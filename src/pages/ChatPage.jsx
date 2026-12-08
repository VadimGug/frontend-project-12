import React, { useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AppShell,
  Group,
  Title,
  Button,
  ActionIcon,
  Menu,
  Grid,
  Stack,
  Text,
  NavLink,
  Paper,
  ScrollArea,
  TextInput,
  Center,
  Loader,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import useAuthStore from '../store/authStore.js';
import useUiStore, { defaultChannelId } from '../store/uiStore.js';
import { useSocket } from '../context/SocketContext.js';
import { fetchChannels, fetchMessages, sendMessage } from '../api/chatApi.js';
import ChannelModals from '../components/ChannelModals.jsx';

const ChatPage = () => {
  const token = useAuthStore((state) => state.token);
  const username = useAuthStore((state) => state.username);
  const logOut = useAuthStore((state) => state.logOut);
  const currentChannelId = useUiStore((state) => state.currentChannelId);
  const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId);
  const openModal = useUiStore((state) => state.openModal);

  const socket = useSocket();
  const queryClient = useQueryClient();
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const {
    data: channels = [],
    isLoading: isChannelsLoading,
  } = useQuery({
    queryKey: ['channels'],
    queryFn: () => fetchChannels(token),
  });

  const {
    data: messages = [],
    isLoading: isMessagesLoading,
  } = useQuery({
    queryKey: ['messages'],
    queryFn: () => fetchMessages(token),
  });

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
      if (useUiStore.getState().currentChannelId === id) {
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
    inputRef.current?.focus();
  }, [activeChannelId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages.length]);

  const handleSubmit = ({ body }) => {
    const trimmed = body.trim();
    if (!trimmed) return;

    sendMessageMutation.mutate({
      body: trimmed,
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
    <AppShell header={{ height: 60 }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Title order={3}>Hexlet Chat</Title>
          <Button variant="outline" onClick={logOut}>
            Выйти
          </Button>
        </Group>
      </AppShell.Header>

      <AppShell.Main>
        <Paper withBorder shadow="sm" radius="md" h="calc(100vh - 92px)">
          <Grid h="100%" gutter={0}>
            {/* Левая колонка: список каналов */}
            <Grid.Col
              span={{ base: 4, sm: 3 }}
              style={{ borderRight: '1px solid var(--mantine-color-gray-3)' }}
            >
              <Stack p="md" gap="xs">
                <Group justify="space-between">
                  <Text fw={700} size="sm" c="dimmed">
                    Каналы
                  </Text>
                  <ActionIcon
                    variant="subtle"
                    size="sm"
                    aria-label="Добавить канал"
                    onClick={() => openModal('adding')}
                  >
                    +
                  </ActionIcon>
                </Group>

                <ScrollArea h="calc(100vh - 160px)">
                  {channels.map((channel) => (
                    <Group key={channel.id} gap={4} wrap="nowrap">
                      <NavLink
                        label={(
                          <Text truncate="end" size="sm">
                            {`# ${channel.name}`}
                          </Text>
                        )}
                        active={channel.id === activeChannelId}
                        onClick={() => setCurrentChannelId(channel.id)}
                        variant="filled"
                        style={{ flex: 1, minWidth: 0 }}
                      />
                      {channel.removable && (
                        <Menu position="bottom-end" withinPortal>
                          <Menu.Target>
                            <ActionIcon
                              variant="subtle"
                              color="gray"
                              aria-label="Управление каналом"
                            >
                              ⋮
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            <Menu.Item
                              color="red"
                              onClick={() => openModal('removing', channel.id)}
                            >
                              Удалить
                            </Menu.Item>
                            <Menu.Item
                              onClick={() => openModal('renaming', channel.id)}
                            >
                              Переименовать
                            </Menu.Item>
                          </Menu.Dropdown>
                        </Menu>
                      )}
                    </Group>
                  ))}
                </ScrollArea>
              </Stack>
            </Grid.Col>

            {/* Правая колонка: сообщения и форма */}
            <Grid.Col span={{ base: 8, sm: 9 }}>
              <Stack h="100%" justify="space-between" p="md">
                <div>
                  <Text fw={700} truncate="end">
                    {`# ${activeChannel?.name || ''}`}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {`${currentMessages.length} сообщений`}
                  </Text>
                </div>

                <ScrollArea style={{ flex: 1 }}>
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
                      placeholder="Введите сообщение..."
                      aria-label="Новое сообщение"
                      style={{ flex: 1 }}
                      disabled={sendMessageMutation.isPending}
                      {...form.getInputProps('body')}
                    />
                    <Button
                      type="submit"
                      loading={sendMessageMutation.isPending}
                      disabled={!form.values.body.trim()}
                    >
                      Отправить
                    </Button>
                  </Group>
                </form>
              </Stack>
            </Grid.Col>
          </Grid>
        </Paper>
      </AppShell.Main>

      <ChannelModals channels={channels} />
    </AppShell>
  );
};

export default ChatPage;
