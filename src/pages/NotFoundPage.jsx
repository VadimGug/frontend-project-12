import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Title, Text, Button, Stack } from '@mantine/core';

const NotFoundPage = () => (
  <Container size="md" my={80}>
    <Stack align="center" gap="md">
      <Title order={1}>404</Title>
      <Title order={2}>Страница не найдена</Title>
      <Text c="dimmed">
        Но вы можете перейти на главную страницу
      </Text>
      <Button component={Link} to="/" variant="light">
        На главную
      </Button>
    </Stack>
  </Container>
);

export default NotFoundPage;
