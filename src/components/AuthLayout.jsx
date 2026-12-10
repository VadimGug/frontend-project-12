import { Container, Paper, Title } from '@mantine/core';

const AuthLayout = ({ title, children }) => (
  <Container size={420} my={40}>
    <Title ta="center" mb="lg">
      {title}
    </Title>
    <Paper withBorder shadow="md" p={30} radius="md">
      {children}
    </Paper>
  </Container>
);

export default AuthLayout;
