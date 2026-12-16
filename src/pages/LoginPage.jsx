import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import * as yup from 'yup';
import {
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
import AuthLayout from '../components/AuthLayout.jsx';
import routes from '../api/routes.js';
import yupResolver from '../utils/yupResolver.js';

const LoginPage = () => {
  const { t } = useTranslation();
  const [authFailed, setAuthFailed] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const logIn = useAuthStore((state) => state.logIn);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (authFailed) {
      inputRef.current?.select();
    }
  }, [authFailed]);

  const validationSchema = yup.object().shape({
    username: yup.string().trim().required(t('validation.required')),
    password: yup.string().required(t('validation.required')),
  });

  const form = useForm({
    initialValues: {
      username: '',
      password: '',
    },
    validate: yupResolver(validationSchema),
  });

  const handleSubmit = async (values) => {
    setAuthFailed(false);
    try {
      const response = await axios.post(routes.loginPath(), values);
      logIn(response.data);
      navigate('/');
    } catch (err) {
      if (err.response?.status === 401) {
        setAuthFailed(true);
      } else {
        notifications.show({
          color: 'red',
          message: t('notifications.networkError'),
        });
      }
    }
  };

  return (
    <AuthLayout title={t('login.title')}>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          <TextInput
            ref={inputRef}
            label={t('login.username')}
            placeholder={t('login.username')}
            error={form.errors.username || authFailed}
            disabled={form.isSubmitting}
            {...form.getInputProps('username')}
          />
          <PasswordInput
            label={t('login.password')}
            placeholder={t('login.password')}
            withAsterisk={false}
            error={form.errors.password || authFailed}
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
    </AuthLayout>
  );
};

export default LoginPage;
