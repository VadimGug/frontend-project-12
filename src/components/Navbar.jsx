import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Group, Anchor, Button, Paper } from '@mantine/core';
import useAuthStore from '../store/authStore.js';

const Navbar = () => {
  const { t } = useTranslation();
  const token = useAuthStore((state) => state.token);
  const logOut = useAuthStore((state) => state.logOut);

  return (
    <Paper withBorder radius={0} px="md" h={60}>
      <Group h="100%" justify="space-between">
        <Anchor
          component={Link}
          to="/"
          fw={700}
          size="lg"
          underline="never"
          c="inherit"
        >
          {t('navbar.brand')}
        </Anchor>

        {token && (
          <Button variant="outline" onClick={logOut}>
            {t('navbar.logout')}
          </Button>
        )}
      </Group>
    </Paper>
  );
};

export default Navbar;
