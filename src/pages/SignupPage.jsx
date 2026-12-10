import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import {
  TextInput,
  PasswordInput,
  Button,
  Stack,
  Alert,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import useAuthStore from '../store/authStore.js';
import AuthLayout from '../components/AuthLayout.jsx';
import routes from '../api/routes.js';

const SignupPage = () => {
  const { t } = useTranslation();
  const [registrationFailed, setRegistrationFailed] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const logIn = useAuthStore((state) => state.logIn);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (registrationFailed) {
      inputRef.current?.select();
    }
  }, [registrationFailed]);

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
      const response = await axios.post(routes.signupPath(), {
        username: username.trim(),
        password,
      });
      logIn(response.data);
      navigate('/');
    } catch (err) {
      if (err.response?.status === 409) {
        setRegistrationFailed(true);
      } else {
        notifications.show({
          color: 'red',
          message: t('notifications.networkError'),
        });
      }
    }
  };

  return (
    <AuthLayout title={t('signup.title')}>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          <TextInput
            ref={inputRef}
            label={t('signup.username')}
            placeholder={t('signup.usernamePlaceholder')}
            disabled={form.isSubmitting}
            {...form.getInputProps('username')}
          />
          <PasswordInput
            label={t('signup.password')}
            placeholder={t('signup.passwordPlaceholder')}
            withAsterisk={false}
            disabled={form.isSubmitting}
            {...form.getInputProps('password')}
          />
          <PasswordInput
            label={t('signup.confirmPassword')}
            placeholder={t('signup.confirmPasswordPlaceholder')}
            withAsterisk={false}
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
    </AuthLayout>
  );
};

export default SignupPage;
