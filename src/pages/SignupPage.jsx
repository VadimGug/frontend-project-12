import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import useAuthStore from '../store/authStore.js';

const SignupPage = () => {
  const { t } = useTranslation();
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
        if (!trimmed) return t('validation.required');
        if (trimmed.length < 3 || trimmed.length > 20) {
          return t('validation.usernameLength');
        }
        return null;
      },
      password: (value) => {
        if (!value) return t('validation.required');
        if (value.length < 6) {
          return t('validation.passwordLength');
        }
        return null;
      },
      confirmPassword: (value, values) => {
        if (!value) return t('validation.required');
        if (value !== values.password) {
          return t('validation.passwordMatch');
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
        {t('signup.title')}
      </Title>

      <Paper withBorder shadow="md" p={30} radius="md">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <TextInput
              ref={inputRef}
              label={t('signup.username')}
              placeholder={t('signup.usernamePlaceholder')}
              required
              disabled={form.isSubmitting}
              {...form.getInputProps('username')}
            />
            <PasswordInput
              label={t('signup.password')}
              placeholder={t('signup.passwordPlaceholder')}
              required
              disabled={form.isSubmitting}
              {...form.getInputProps('password')}
            />
            <PasswordInput
              label={t('signup.confirmPassword')}
              placeholder={t('signup.confirmPasswordPlaceholder')}
              required
              disabled={form.isSubmitting}
              {...form.getInputProps('confirmPassword')}
            />
            {registrationFailed && (
              <Alert color="red" variant="light">
                {t('signup.userExists')}
              </Alert>
            )}
            <Button
              type="submit"
              fullWidth
              mt="md"
              loading={form.isSubmitting}
            >
              {t('signup.submit')}
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
};

export default SignupPage;
