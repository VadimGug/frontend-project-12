import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import {
  Container,
  Paper,
  Title,
  TextInput,
  PasswordInput,
  Button,
  Stack,
  Alert,
  Text,
  Anchor,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import useAuthStore from '../store/authStore.js';

const LoginPage = () => {
  const { t } = useTranslation();
  const [authFailed, setAuthFailed] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const logIn = useAuthStore((state) => state.logIn);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const form = useForm({
    initialValues: {
      username: '',
      password: '',
    },
  });

  const handleSubmit = async (values) => {
    setAuthFailed(false);
    try {
      const response = await axios.post('/api/v1/login', values);
      logIn(response.data);
      navigate('/');
    } catch (err) {
      if (err.response?.status === 401) {
        setAuthFailed(true);
        inputRef.current?.select();
      } else {
        notifications.show({
          color: 'red',
          message: t('notifications.networkError'),
        });
      }
    }
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center" mb="lg">
        {t('login.title')}
      </Title>

      <Paper withBorder shadow="md" p={30} radius="md">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <TextInput
              ref={inputRef}
              label={t('login.username')}
              placeholder={t('login.username')}
              required
              error={authFailed}
              disabled={form.isSubmitting}
              {...form.getInputProps('username')}
            />
            <PasswordInput
              label={t('login.password')}
              placeholder={t('login.password')}
              required
              error={authFailed}
              disabled={form.isSubmitting}
              {...form.getInputProps('password')}
            />
            {authFailed && (
              <Alert color="red" variant="light">
                {t('login.authFailed')}
              </Alert>
            )}
            <Button
              type="submit"
              fullWidth
              mt="md"
              loading={form.isSubmitting}
            >
              {t('login.submit')}
            </Button>
          </Stack>
        </form>

        <Text ta="center" mt="md" size="sm">
          {`${t('login.noAccount')} `}
          <Anchor component={Link} to="/signup">
            {t('login.signupLink')}
          </Anchor>
        </Text>
      </Paper>
    </Container>
  );
};

export default LoginPage;
