import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { Box, Button, Icon, Text, cssClass } from '@adminjs/design-system';

type ThemeState = {
  id: string;
  name: string;
  availableThemes?: ThemeState[];
  [key: string]: unknown;
};

type AdminSessionState = {
  email?: string;
  [key: string]: unknown;
};

type PathsState = {
  logoutPath?: string;
  [key: string]: unknown;
};

type BrandingState = {
  companyName?: string;
  [key: string]: unknown;
};

type VersionsState = {
  admin?: string;
  app?: string;
  [key: string]: unknown;
};

type ThemeTokens = {
  sizes?: { navbarHeight?: string };
  borders?: { default?: string };
  colors?: { container?: string };
  [key: string]: unknown;
};

type StateSnapshot = {
  theme?: ThemeState | null;
  session?: AdminSessionState | null;
  paths?: PathsState;
  branding?: BrandingState;
  versions?: VersionsState;
  [key: string]: unknown;
};

declare global {
  interface Window {
    REDUX_STATE?: StateSnapshot;
    THEME?: ThemeTokens;
  }
}

type Props = {
  toggleSidebar: () => void;
};

const NAVBAR_FALLBACK_STYLE: Readonly<React.CSSProperties> = Object.freeze({
  height: '64px',
  borderBottom: '1px solid transparent',
  backgroundColor: '#ffffff',
  display: 'flex',
  alignItems: 'center',
} satisfies React.CSSProperties);

const getNavBarStyle = (): React.CSSProperties => {
  if (typeof window === 'undefined') {
    return { ...NAVBAR_FALLBACK_STYLE };
  }
  const theme = window.THEME;

  return {
    height: theme?.sizes?.navbarHeight ?? NAVBAR_FALLBACK_STYLE.height,
    borderBottom: theme?.borders?.default ?? NAVBAR_FALLBACK_STYLE.borderBottom,
    backgroundColor:
      theme?.colors?.container ?? NAVBAR_FALLBACK_STYLE.backgroundColor,
    display: NAVBAR_FALLBACK_STYLE.display,
    alignItems: NAVBAR_FALLBACK_STYLE.alignItems,
  };
};

const readSnapshot = (): StateSnapshot => {
  if (typeof window === 'undefined') {
    return {};
  }
  const fallback: StateSnapshot = {};
  return window.REDUX_STATE ?? fallback;
};

const TopBar: React.FC<Props> = ({ toggleSidebar }) => {
  const snapshot = useMemo<StateSnapshot>(() => readSnapshot(), []);
  const [themeState, setThemeState] = useState<ThemeState | null>(
    snapshot.theme ?? null,
  );

  useEffect(() => {
    const savedTheme = localStorage.getItem('adminjs-theme');
    if (savedTheme && themeState?.availableThemes) {
      const theme = themeState.availableThemes.find((t) => t.id === savedTheme);
      if (theme) {
        setThemeState({
          ...theme,
          availableThemes: themeState.availableThemes,
        });
      }
    }
  }, []);

  // const session: AdminSessionState | null = snapshot.session ?? null;
  // const paths: PathsState = snapshot.paths ?? {};
  const branding: BrandingState = snapshot.branding ?? {};
  const versions: VersionsState = snapshot.versions ?? {};
  const navBarStyle = useMemo<React.CSSProperties>(() => getNavBarStyle(), []);

  const isDarkMode = themeState?.id === 'dark';

  const handleToggle = useCallback(() => {
    const available = themeState?.availableThemes ?? [];
    const lightTheme = available.find((t) => t.id === 'light');
    const darkTheme = available.find((t) => t.id === 'dark');

    if (!lightTheme || !darkTheme) return;

    const nextTheme = isDarkMode ? lightTheme : darkTheme;

    // Update AdminJS state directly
    if (window.REDUX_STATE) {
      window.REDUX_STATE.theme = {
        ...nextTheme,
        availableThemes: available,
      };
    }

    localStorage.setItem('adminjs-theme', nextTheme.id);
    setThemeState({ ...nextTheme, availableThemes: available });

    // Force reload to apply theme
    window.location.reload();
  }, [isDarkMode, themeState]);

  // const logoutPath =
  //   typeof paths.logoutPath === 'string' && paths.logoutPath.length
  //     ? paths.logoutPath
  //     : undefined;

  // const handleLogout = useCallback(() => {
  //   if (logoutPath) {
  //     window.location.href = logoutPath;
  //   }
  // }, [logoutPath]);

  const companyName =
    typeof branding.companyName === 'string' && branding.companyName.length
      ? branding.companyName
      : null;
  const adminVersion =
    typeof versions.admin === 'string' && versions.admin.length
      ? versions.admin
      : undefined;
  const appVersion =
    typeof versions.app === 'string' && versions.app.length
      ? versions.app
      : undefined;
  // const sessionEmail =
  //   typeof session?.email === 'string' && session.email.length
  //     ? session.email
  //     : undefined;

  return (
    <Box
      data-css="topbar"
      className={cssClass('NavBar')}
      display="flex"
      alignItems="center"
      style={{ ...navBarStyle, paddingBottom: '1.1rem', paddingTop: '1.1rem' }}
    >
      <Box
        py="lg"
        px={['default', 'lg']}
        onClick={toggleSidebar}
        display={['block', 'block', 'block', 'block', 'none']}
        style={{ cursor: 'pointer' }}
      >
        <Icon icon="Menu" size={24} />
      </Box>

      <Box flex flexGrow={1} px="xxl">
        {companyName ? <Text fontWeight="bold">{companyName}</Text> : null}
        {(adminVersion || appVersion) && (
          <Text variant="xs" color="grey60">
            {adminVersion ? `Admin ${adminVersion}` : ''}
            {appVersion ? ` · App ${appVersion}` : ''}
          </Text>
        )}
      </Box>

      <Button size="sm" variant="text" mr="lg" onClick={handleToggle}>
        <Icon icon={isDarkMode ? 'Sun' : 'Moon'} mr="sm" />
      </Button>

      {/* {sessionEmail ? (
        <Box display="flex" alignItems="center" mr="xl" data-css="logged-in">
          <Icon icon="User" mr="sm" />
          <Text mr="md">{sessionEmail}</Text>
          {logoutPath ? (
            <Button size="sm" variant="text" onClick={handleLogout}>
              Logout
            </Button>
          ) : null}
        </Box>
      ) : null} */}
    </Box>
  );
};

export default TopBar;
