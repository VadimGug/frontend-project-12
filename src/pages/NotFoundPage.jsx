import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Container, Title, Text, Button, Stack } from '@mantine/core';

const NotFoundPage = () => {
  const { t } = useTranslation();

  return (
    <Container size="md" my={80}>
      <Stack align="center" gap="md">
        <Title order={1}>{t('notFound.code')}</Title>
        <Title order={2}>{t('notFound.title')}</Title>
        <Text c="dimmed">
          {t('notFound.description')}
        </Text>
        <Button component={Link} to="/" variant="light">
          {t('notFound.homeButton')}
        </Button>
      </Stack>
    </Container>
  );
};

export default NotFoundPage;
