import React from 'react';
import {
  Container,
  Paper,
  Title,
  TextInput,
  PasswordInput,
  Button,
  Stack,
} from '@mantine/core';
import { useForm } from '@mantine/form';

const LoginPage = () => {
  const form = useForm({
    initialValues: {
      username: '',
      password: '',
    },
  });

  const handleSubmit = (values) => {
    console.log(values);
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
              label="Ваш ник"
              placeholder="Ваш ник"
              required
              {...form.getInputProps('username')}
            />
            <PasswordInput
              label="Пароль"
              placeholder="Пароль"
              required
              {...form.getInputProps('password')}
            />
            <Button type="submit" fullWidth mt="md">
              Войти
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
};

export default LoginPage;
