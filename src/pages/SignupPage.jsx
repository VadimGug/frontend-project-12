import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
} from '@mantine/core';
import { useForm } from '@mantine/form';
import useAuthStore from '../store/authStore.js';

const SignupPage = () => {
  const [registrationFailed, setRegistrationFailed] = useState(false);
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
      confirmPassword: '',
    },
    validateInputOnBlur: true,
    validate: {
      username: (value) => {
        const trimmed = value.trim();
        if (!trimmed) return 'Обязательное поле';
        if (trimmed.length < 3 || trimmed.length > 20) {
          return 'От 3 до 20 символов';
        }
        return null;
      },
      password: (value) => {
        if (!value) return 'Обязательное поле';
        if (value.length < 6) {
          return 'Не менее 6 символов';
        }
        return null;
      },
      confirmPassword: (value, values) => {
        if (!value) return 'Обязательное поле';
        if (value !== values.password) {
          return 'Пароли должны совпадать';
        }
        return null;
      },
    },
  });

  const handleSubmit = async ({ username, password }) => {
    setRegistrationFailed(false);
    try {
      const response = await axios.post('/api/v1/signup', {
        username: username.trim(),
        password,
      });
      logIn(response.data);
      navigate('/');
    } catch (err) {
      if (err.response?.status === 409) {
        setRegistrationFailed(true);
        inputRef.current?.select();
      } else {
        throw err;
      }
    }
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center" mb="lg">
        Регистрация
      </Title>

      <Paper withBorder shadow="md" p={30} radius="md">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <TextInput
              ref={inputRef}
              label="Имя пользователя"
              placeholder="От 3 до 20 символов"
              required
              disabled={form.isSubmitting}
              {...form.getInputProps('username')}
            />
            <PasswordInput
              label="Пароль"
              placeholder="Не менее 6 символов"
              required
              disabled={form.isSubmitting}
              {...form.getInputProps('password')}
            />
            <PasswordInput
              label="Подтвердите пароль"
              placeholder="Пароли должны совпадать"
              required
              disabled={form.isSubmitting}
              {...form.getInputProps('confirmPassword')}
            />
            {registrationFailed && (
              <Alert color="red" variant="light">
                Такой пользователь уже существует
              </Alert>
            )}
            <Button
              type="submit"
              fullWidth
              mt="md"
              loading={form.isSubmitting}
            >
              Зарегистрироваться
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
};

export default SignupPage;
