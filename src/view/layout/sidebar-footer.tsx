import { useCurrentAdmin, useTranslation } from 'adminjs';
import { Avatar, Box, Button, Icon, Text } from '@adminjs/design-system';
import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import type { CurrentAdmin } from 'adminjs';

type PathsState = {
  logoutPath: string;
  rootPath: string;
};

const SidebarFooter: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [rawCurrentAdmin] = useCurrentAdmin();
  const fallbackPaths: PathsState = {
    logoutPath: '/admin/logout',
    rootPath: '/admin',
  };
  const paths =
    useSelector((state: { paths?: PathsState }) => state.paths) ??
    fallbackPaths;
  const { translateButton } = useTranslation();

  const currentAdmin: CurrentAdmin = rawCurrentAdmin ?? {
    email: 'admin@example.com',
    name: 'Administrator',
  };
  const customName =
    typeof currentAdmin.name === 'string' ? currentAdmin.name : undefined;
  const displayName =
    currentAdmin.title ??
    customName ??
    currentAdmin.email?.split('@')[0] ??
    'Administrator';
  const email = currentAdmin.email ?? '';

  const avatarInitial =
    (displayName && displayName.charAt(0).toUpperCase()) || 'A';

  const menuItems: Array<{ label: string; icon: string; href: string }> = [
    { label: 'Account', icon: 'User', href: paths.rootPath },
    { label: 'Billing', icon: 'CreditCard', href: paths.rootPath },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        event.target instanceof Node &&
        !menuRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCardToggle = () => {
    setIsMenuOpen((previous) => !previous);
  };

  const handleLogout = (logoutEvent: React.MouseEvent<HTMLButtonElement>) => {
    logoutEvent.preventDefault();
    setIsMenuOpen(false);
    window.location.href = paths.logoutPath;
  };

  return (
    <Box px="md" pb="lg" mt="auto" data-css="sidebar-footer" ref={menuRef}>
      {isMenuOpen ? (
        <Box
          mb="lg"
          bg="#ededed"
          color="white"
          borderRadius=".5rem"
          boxShadow="cardHover"
          p="lg"
        >
          <Box display="flex" alignItems="center" mb="lg">
            <Avatar
              src={currentAdmin.avatarUrl}
              alt={displayName}
              size="lg"
              mr="md"
            >
              {avatarInitial}
            </Avatar>
            <Box>
              <Text color="black" fontWeight="bold">
                {displayName}
              </Text>
              {email ? (
                <Text color="#4a4a4a" fontSize="sm">
                  {email}
                </Text>
              ) : null}
            </Box>
          </Box>

          <Box display="flex" flexDirection="column">
            {menuItems.map((item) => (
              <Button
                key={item.label}
                variant="text"
                color="grey40"
                justifyContent="flex-start"
                width="100%"
                py="sm"
                px="lg"
                textAlign="left"
                onClick={(clickEvent: React.MouseEvent<HTMLButtonElement>) => {
                  clickEvent.preventDefault();
                  setIsMenuOpen(false);
                  window.location.href = item.href;
                }}
                style={{ borderRadius: '12px' }}
              >
                <Icon icon={item.icon} mr="lg" />
                {item.label}
              </Button>
            ))}

            <Button
              variant="text"
              color="grey40"
              justifyContent="flex-start"
              width="100%"
              py="sm"
              px="lg"
              mt="md"
              textAlign="left"
              onClick={handleLogout}
              style={{ borderRadius: '12px' }}
            >
              <Icon icon="LogOut" mr="lg" />
              {translateButton('logout')}
            </Button>
          </Box>
        </Box>
      ) : null}

      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        px="lg"
        py="md"
        bg="#ededed"
        color="white"
        borderRadius=".5rem"
        boxShadow="card"
        width="100%"
        style={{ cursor: 'pointer' }}
        onClick={handleCardToggle}
      >
        <Box display="flex" alignItems="center">
          <Avatar
            src={currentAdmin.avatarUrl}
            alt={displayName}
            size="lg"
            mr="md"
          >
            {avatarInitial}
          </Avatar>
          <Box>
            <Text color="black" fontWeight="bold">
              {displayName}
            </Text>
            {email ? (
              <Text color="#4a4a4a" fontSize="sm">
                {email}
              </Text>
            ) : null}
          </Box>
        </Box>
        <Icon icon={isMenuOpen ? 'ChevronUp' : 'ChevronDown'} color="grey40" />
      </Box>
    </Box>
  );
};

export default SidebarFooter;
