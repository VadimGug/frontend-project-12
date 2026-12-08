import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AppShell,
  Group,
  Title,
  Button,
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
import useAuthStore from '../store/authStore.js';
import useUiStore from '../store/uiStore.js';
import { fetchChannels, fetchMessages } from '../api/chatApi.js';

const ChatPage = () => {
  const token = useAuthStore((state) => state.token);
  const logOut = useAuthStore((state) => state.logOut);
  const currentChannelId = useUiStore((state) => state.currentChannelId);
  const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId);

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
                <Text fw={700} size="sm" c="dimmed">
                  Каналы
                </Text>
                <ScrollArea h="calc(100vh - 160px)">
                  {channels.map((channel) => (
                    <NavLink
                      key={channel.id}
                      label={`# ${channel.name}`}
                      active={channel.id === activeChannelId}
                      onClick={() => setCurrentChannelId(channel.id)}
                      variant="filled"
                    />
                  ))}
                </ScrollArea>
              </Stack>
            </Grid.Col>

            {/* Правая колонка: сообщения и форма */}
            <Grid.Col span={{ base: 8, sm: 9 }}>
              <Stack h="100%" justify="space-between" p="md">
                <div>
                  <Text fw={700}>
                    {`# ${activeChannel?.name || ''}`}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {`${currentMessages.length} сообщений`}
                  </Text>
                </div>

                <ScrollArea style={{ flex: 1 }}>
                  <Stack gap="xs">
                    {currentMessages.map((msg) => (
                      <div key={msg.id}>
                        <Text span fw={700}>
                          {`${msg.username}: `}
                        </Text>
                        <Text span>{msg.body}</Text>
                      </div>
                    ))}
                  </Stack>
                </ScrollArea>

                <form onSubmit={(e) => e.preventDefault()}>
                  <Group gap="xs">
                    <TextInput
                      placeholder="Введите сообщение..."
                      aria-label="Новое сообщение"
                      style={{ flex: 1 }}
                    />
                    <Button type="submit">Отправить</Button>
                  </Group>
                </form>
              </Stack>
            </Grid.Col>
          </Grid>
        </Paper>
      </AppShell.Main>
    </AppShell>
  );
};

export default ChatPage;
