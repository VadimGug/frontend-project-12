import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
import useAuthStore from '../store/authStore.js';

const LoginPage = () => {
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
        throw err;
      }
    }
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center" mb="lg">
        Войти
      </Title>

      <Paper withBorder shadow="md" p={30} radius="md">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <TextInput
              ref={inputRef}
              label="Ваш ник"
              placeholder="Ваш ник"
              required
              error={authFailed}
              disabled={form.isSubmitting}
              {...form.getInputProps('username')}
            />
            <PasswordInput
              label="Пароль"
              placeholder="Пароль"
              required
              error={authFailed}
              disabled={form.isSubmitting}
              {...form.getInputProps('password')}
            />
            {authFailed && (
              <Alert color="red" variant="light">
                Неверные имя пользователя или пароль
              </Alert>
            )}
            <Button
              type="submit"
              fullWidth
              mt="md"
              loading={form.isSubmitting}
            >
              Войти
            </Button>
          </Stack>
        </form>

        <Text ta="center" mt="md" size="sm">
          Нет аккаунта?{' '}
          <Anchor component={Link} to="/signup">
            Регистрация
          </Anchor>
        </Text>
      </Paper>
    </Container>
  );
};

export default LoginPage;
