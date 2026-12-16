import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import * as yup from 'yup';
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
import yupResolver from '../utils/yupResolver.js';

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

  const validationSchema = yup.object().shape({
    username: yup
      .string()
      .trim()
      .required(t('validation.required'))
      .min(3, t('validation.usernameLength'))
      .max(20, t('validation.usernameLength')),
    password: yup
      .string()
      .required(t('validation.required'))
      .min(6, t('validation.passwordLength')),
    confirmPassword: yup
      .string()
      .required(t('validation.required'))
      .oneOf([yup.ref('password')], t('validation.passwordMatch')),
  });

  const form = useForm({
    initialValues: {
      username: '',
      password: '',
      confirmPassword: '',
    },
    validateInputOnBlur: true,
    validate: yupResolver(validationSchema),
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
