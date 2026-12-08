import React from 'react';
import { Container, Group, Title, Button } from '@mantine/core';
import useAuthStore from '../store/authStore.js';

const ChatPage = () => {
  const logOut = useAuthStore((state) => state.logOut);

  return (
    <Container>
      <Group justify="space-between" mt="md">
        <Title order={2}>Чат</Title>
        <Button variant="outline" onClick={logOut}>
          Выйти
        </Button>
      </Group>
    </Container>
  );
};

export default ChatPage;
