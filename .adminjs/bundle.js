(function (adminjs, designSystem, React$1, reactRedux) {
  'use strict';

  function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

  var React__default = /*#__PURE__*/_interopDefault(React$1);

  const formatNumber = value => Intl.NumberFormat('en-US', {
    notation: 'compact'
  }).format(value);
  const formatCurrency = value => Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(value);
  const Dashboard = () => {
    const {
      translateMessage
    } = adminjs.useTranslation();
    const [data, setData] = React$1.useState(null);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [loading, setLoading] = React$1.useState(true);
    React$1.useEffect(() => {
      setLoading(true);
      fetch('/admin/api/dashboard').then(response => response.json()).then(data => setData(data)).catch(() => setData(null)).finally(() => setLoading(false));
    }, []);
    const resolved = React$1.useMemo(() => {
      return {
        message: data?.message ?? 'Welcome back to your command center for The Virtual Study Hall.',
        userCount: data?.userCount ?? 0,
        activePrograms: data?.activePrograms ?? 0,
        monthlyRevenue: data?.monthlyRevenue ?? 0,
        conversionRate: data?.conversionRate ?? 0,
        newLeads: data?.newLeads ?? 0,
        recentUsers: data?.recentUsers ?? [],
        upcomingSessions: data?.upcomingSessions ?? [],
        notifications: data?.notifications ?? []
      };
    }, [data]);
    const metrics = [{
      key: 'total-users',
      label: 'Total Learners',
      icon: 'Users',
      value: resolved.userCount,
      description: 'Across all active cohorts',
      format: 'number',
      trend: 12
    }, {
      key: 'active-programs',
      label: 'Active Programs',
      icon: 'Layers',
      value: resolved.activePrograms ?? 0,
      description: 'Live tracks right now',
      format: 'number',
      trend: 8
    }, {
      key: 'monthly-revenue',
      label: 'Monthly Revenue',
      icon: 'DollarSign',
      value: resolved.monthlyRevenue ?? 0,
      description: 'Projected payouts this month',
      format: 'currency',
      trend: 4
    }, {
      key: 'conversion-rate',
      label: 'Lead Conversion',
      icon: 'TrendingUp',
      value: resolved.conversionRate ?? 0,
      description: 'Trial to enrollment ratio',
      format: 'percent',
      trend: -2
    }, {
      key: 'new-leads',
      label: 'New Leads',
      icon: 'Target',
      value: resolved.newLeads ?? 0,
      description: 'Captured in the last 7 days',
      format: 'number',
      trend: 18
    }];
    const formatMetricValue = metric => {
      if (metric.format === 'currency') {
        return formatCurrency(metric.value);
      }
      if (metric.format === 'percent') {
        return `${metric.value.toFixed(1)}%`;
      }
      return formatNumber(metric.value);
    };

    // const severityVariantMap: Record<
    //   NonNullable<DashboardNotification['severity']>,
    //   'primary' | 'success' | 'warning' | 'danger'
    // > = {
    //   info: 'primary',
    //   success: 'success',
    //   warning: 'warning',
    //   danger: 'danger',
    // };

    return /*#__PURE__*/React.createElement(designSystem.Box, {
      variant: "grey",
      p: "xl"
    }, /*#__PURE__*/React.createElement(designSystem.Box, {
      mx: "auto"
    }, /*#__PURE__*/React.createElement(designSystem.Box, {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "lg",
      mb: "xl"
    }, /*#__PURE__*/React.createElement(designSystem.Box, null, /*#__PURE__*/React.createElement(designSystem.H1, {
      mb: "sm"
    }, translateMessage('Welcome to Dashboard'))), /*#__PURE__*/React.createElement(designSystem.Button, {
      variant: "primary",
      size: "lg"
    }, /*#__PURE__*/React.createElement(designSystem.Icon, {
      icon: "Plus",
      mr: "sm"
    }), "Create New Room")), /*#__PURE__*/React.createElement(designSystem.Box, {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gridGap: "xl"
    }, metrics.map(metric => /*#__PURE__*/React.createElement(designSystem.Box, {
      key: metric.key,
      variant: "white",
      borderRadius: "lg",
      boxShadow: "card",
      p: "xl",
      display: "flex",
      flexDirection: "column"
    }, /*#__PURE__*/React.createElement(designSystem.Box, {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      mb: "lg"
    }, /*#__PURE__*/React.createElement(designSystem.Box, {
      display: "flex",
      alignItems: "center"
    }, /*#__PURE__*/React.createElement(designSystem.Icon, {
      icon: metric.icon,
      size: 24,
      color: "primary100",
      bg: "primary20",
      rounded: true,
      p: "sm",
      mr: "md"
    }), /*#__PURE__*/React.createElement(designSystem.Label, {
      m: "0",
      color: "grey60"
    }, metric.label)), /*#__PURE__*/React.createElement(designSystem.Badge, {
      variant: metric.trend >= 0 ? 'success' : 'danger',
      size: "sm"
    }, metric.trend >= 0 ? '+' : '', metric.trend, "%")), /*#__PURE__*/React.createElement(designSystem.H5, {
      fontSize: "h2",
      mb: "sm"
    }, formatMetricValue(metric)), /*#__PURE__*/React.createElement(designSystem.Text, {
      color: "grey60"
    }, metric.description)))), /*#__PURE__*/React.createElement(designSystem.Box, {
      variant: "white",
      borderRadius: "lg",
      boxShadow: "card",
      p: "xl",
      mt: "xl"
    }, /*#__PURE__*/React.createElement(designSystem.Box, {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      mb: "lg"
    }, /*#__PURE__*/React.createElement(designSystem.H5, {
      m: "0"
    }, "Recent members"), /*#__PURE__*/React.createElement(designSystem.Button, {
      variant: "outlined"
    }, "Export list", /*#__PURE__*/React.createElement(designSystem.Icon, {
      icon: "Download",
      ml: "sm"
    }))), /*#__PURE__*/React.createElement(designSystem.Table, null, /*#__PURE__*/React.createElement(designSystem.TableHead, null, /*#__PURE__*/React.createElement(designSystem.TableRow, null, /*#__PURE__*/React.createElement(designSystem.TableCell, null, "Name"), /*#__PURE__*/React.createElement(designSystem.TableCell, null, "Email"), /*#__PURE__*/React.createElement(designSystem.TableCell, null, "Joined"), /*#__PURE__*/React.createElement(designSystem.TableCell, {
      textAlign: "right"
    }, "Status"))), /*#__PURE__*/React.createElement(designSystem.TableBody, null, resolved.recentUsers.length > 0 ? resolved.recentUsers.map(user => /*#__PURE__*/React.createElement(designSystem.TableRow, {
      key: user.id
    }, /*#__PURE__*/React.createElement(designSystem.TableCell, null, /*#__PURE__*/React.createElement(designSystem.Text, {
      fontWeight: "bold"
    }, user.name)), /*#__PURE__*/React.createElement(designSystem.TableCell, null, user.email), /*#__PURE__*/React.createElement(designSystem.TableCell, null, user.joinedAt), /*#__PURE__*/React.createElement(designSystem.TableCell, {
      textAlign: "right"
    }, user.status ? /*#__PURE__*/React.createElement(designSystem.Badge, {
      variant: user.status === 'Active' ? 'success' : user.status === 'Invited' ? 'info' : 'danger',
      size: "sm"
    }, user.status) : '—'))) : /*#__PURE__*/React.createElement(designSystem.TableRow, null, /*#__PURE__*/React.createElement(designSystem.TableCell, {
      colSpan: 4,
      textAlign: "center"
    }, /*#__PURE__*/React.createElement(designSystem.Text, {
      color: "grey60"
    }, "No users found"))))))));
  };

  const SubscriptionForm = ({
    plans,
    userId,
    onSuccess
  }) => {
    const [selectedPlan, setSelectedPlan] = React$1.useState(null);
    const [billingCycle, setBillingCycle] = React$1.useState('MONTHLY');
    const [loading, setLoading] = React$1.useState(false);
    const handleSubscribe = async () => {
      if (!selectedPlan) return;
      setLoading(true);
      try {
        // Create subscription
        const subscriptionResponse = await fetch('/api/v1/subscription/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userId,
            planId: selectedPlan.id,
            billingCycle
          })
        });
        const subscription = await subscriptionResponse.json();

        // Create payment intent
        const amount = billingCycle === 'MONTHLY' ? selectedPlan.priceMonthly : selectedPlan.priceYearly;
        if (amount > 0) {
          const paymentResponse = await fetch('/api/v1/subscription/payment', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              subscriptionId: subscription.id,
              amount
            })
          });
          const payment = await paymentResponse.json();

          // Redirect to Stripe Checkout with actual client secret
          window.location.href = `/checkout?client_secret=${payment.client_secret}`;
        } else {
          onSuccess();
        }
      } catch (error) {
        console.error('Subscription error:', error);
      } finally {
        setLoading(false);
      }
    };
    return /*#__PURE__*/React__default.default.createElement("div", {
      className: "subscription-form"
    }, /*#__PURE__*/React__default.default.createElement("h2", null, "Choose Your Plan"), /*#__PURE__*/React__default.default.createElement("div", {
      className: "billing-toggle"
    }, /*#__PURE__*/React__default.default.createElement("button", {
      className: billingCycle === 'MONTHLY' ? 'active' : '',
      onClick: () => setBillingCycle('MONTHLY')
    }, "Monthly"), /*#__PURE__*/React__default.default.createElement("button", {
      className: billingCycle === 'YEARLY' ? 'active' : '',
      onClick: () => setBillingCycle('YEARLY')
    }, "Yearly (Save 20%)")), /*#__PURE__*/React__default.default.createElement("div", {
      className: "plans-grid"
    }, plans.map(plan => /*#__PURE__*/React__default.default.createElement("div", {
      key: plan.id,
      className: `plan-card ${selectedPlan?.id === plan.id ? 'selected' : ''}`,
      onClick: () => setSelectedPlan(plan)
    }, /*#__PURE__*/React__default.default.createElement("h3", null, plan.name), /*#__PURE__*/React__default.default.createElement("p", null, plan.description), /*#__PURE__*/React__default.default.createElement("div", {
      className: "price"
    }, "$", billingCycle === 'MONTHLY' ? plan.priceMonthly : plan.priceYearly, /*#__PURE__*/React__default.default.createElement("span", null, "/", billingCycle === 'MONTHLY' ? 'month' : 'year')), /*#__PURE__*/React__default.default.createElement("ul", {
      className: "features"
    }, Object.entries(plan.features).map(([key, value]) => /*#__PURE__*/React__default.default.createElement("li", {
      key: key
    }, key, ": ", value === -1 ? 'Unlimited' : String(value))))))), /*#__PURE__*/React__default.default.createElement("button", {
      onClick: () => void handleSubscribe(),
      disabled: !selectedPlan || loading,
      className: "subscribe-btn"
    }, loading ? 'Processing...' : 'Subscribe Now'));
  };

  const SubscriptionPage = () => {
    const [plans, setPlans] = React$1.useState([]);
    const [loading, setLoading] = React$1.useState(true);
    React$1.useEffect(() => {
      void fetchPlans();
    }, []);
    const fetchPlans = async () => {
      try {
        const response = await fetch('/api/v1/plans');
        const data = await response.json();
        setPlans(data);
      } catch (error) {
        console.error('Error fetching plans:', error);
      } finally {
        setLoading(false);
      }
    };
    const handleSuccess = () => {
      alert('Subscription created successfully!');
    };
    if (loading) {
      return /*#__PURE__*/React__default.default.createElement("div", null, "Loading plans...");
    }
    return /*#__PURE__*/React__default.default.createElement(React__default.default.Fragment, null, /*#__PURE__*/React__default.default.createElement("style", null, `
        .subscription-form { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .billing-toggle { display: flex; gap: 10px; margin-bottom: 30px; justify-content: center; }
        .billing-toggle button { padding: 10px 20px; border: 2px solid #ddd; background: white; cursor: pointer; border-radius: 5px; }
        .billing-toggle button.active { background: #007bff; color: white; border-color: #007bff; }
        .plans-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .plan-card { border: 2px solid #ddd; border-radius: 10px; padding: 20px; cursor: pointer; transition: all 0.3s ease; }
        .plan-card:hover { border-color: #007bff; box-shadow: 0 4px 12px rgba(0,123,255,0.15); }
        .plan-card.selected { border-color: #007bff; background: #f8f9ff; }
        .plan-card h3 { margin: 0 0 10px 0; color: #333; }
        .plan-card p { color: #666; margin-bottom: 15px; }
        .price { font-size: 24px; font-weight: bold; color: #007bff; margin-bottom: 15px; }
        .price span { font-size: 14px; color: #666; }
        .features { list-style: none; padding: 0; margin: 0; }
        .features li { padding: 5px 0; border-bottom: 1px solid #eee; }
        .subscribe-btn { display: block; width: 200px; margin: 0 auto; padding: 15px 30px; background: #007bff; color: white; border: none; border-radius: 5px; font-size: 16px; cursor: pointer; }
        .subscribe-btn:disabled { background: #ccc; cursor: not-allowed; }
        .subscribe-btn:hover:not(:disabled) { background: #0056b3; }
      `), /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        padding: '20px'
      }
    }, /*#__PURE__*/React__default.default.createElement("h1", null, "Subscription Plans"), /*#__PURE__*/React__default.default.createElement(SubscriptionForm, {
      plans: plans,
      userId: "205735aa-2bbc-452d-a856-7076ff102ace",
      onSuccess: handleSuccess
    })));
  };

  const SidebarResourceSection = ({
    resources
  }) => {
    const elements = adminjs.useNavigationResources(resources);
    return /*#__PURE__*/React__default.default.createElement(designSystem.Navigation, {
      elements: elements
    });
  };

  const SidebarFooter = () => {
    const [isMenuOpen, setIsMenuOpen] = React$1.useState(false);
    const menuRef = React$1.useRef(null);
    const [rawCurrentAdmin] = adminjs.useCurrentAdmin();
    const fallbackPaths = {
      logoutPath: '/admin/logout',
      rootPath: '/admin'
    };
    const paths = reactRedux.useSelector(state => state.paths) ?? fallbackPaths;
    const {
      translateButton
    } = adminjs.useTranslation();
    const currentAdmin = rawCurrentAdmin ?? {
      email: 'admin@example.com',
      name: 'Administrator'
    };
    const customName = typeof currentAdmin.name === 'string' ? currentAdmin.name : undefined;
    const displayName = currentAdmin.title ?? customName ?? currentAdmin.email?.split('@')[0] ?? 'Administrator';
    const email = currentAdmin.email ?? '';
    const avatarInitial = displayName && displayName.charAt(0).toUpperCase() || 'A';
    const menuItems = [{
      label: 'Account',
      icon: 'User',
      href: paths.rootPath
    }, {
      label: 'Billing',
      icon: 'CreditCard',
      href: paths.rootPath
    }];
    React$1.useEffect(() => {
      const handleClickOutside = event => {
        if (menuRef.current && event.target instanceof Node && !menuRef.current.contains(event.target)) {
          setIsMenuOpen(false);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, []);
    const handleCardToggle = () => {
      setIsMenuOpen(previous => !previous);
    };
    const handleLogout = logoutEvent => {
      logoutEvent.preventDefault();
      setIsMenuOpen(false);
      window.location.href = paths.logoutPath;
    };
    return /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      px: "md",
      pb: "lg",
      mt: "auto",
      "data-css": "sidebar-footer",
      ref: menuRef
    }, isMenuOpen ? /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      mb: "lg",
      bg: "#ededed",
      color: "white",
      borderRadius: ".5rem",
      boxShadow: "cardHover",
      p: "lg"
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      display: "flex",
      alignItems: "center",
      mb: "lg"
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Avatar, {
      src: currentAdmin.avatarUrl,
      alt: displayName,
      size: "lg",
      mr: "md"
    }, avatarInitial), /*#__PURE__*/React__default.default.createElement(designSystem.Box, null, /*#__PURE__*/React__default.default.createElement(designSystem.Text, {
      color: "black",
      fontWeight: "bold"
    }, displayName), email ? /*#__PURE__*/React__default.default.createElement(designSystem.Text, {
      color: "#4a4a4a",
      fontSize: "sm"
    }, email) : null)), /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      display: "flex",
      flexDirection: "column"
    }, menuItems.map(item => /*#__PURE__*/React__default.default.createElement(designSystem.Button, {
      key: item.label,
      variant: "text",
      color: "grey40",
      justifyContent: "flex-start",
      width: "100%",
      py: "sm",
      px: "lg",
      textAlign: "left",
      onClick: clickEvent => {
        clickEvent.preventDefault();
        setIsMenuOpen(false);
        window.location.href = item.href;
      },
      style: {
        borderRadius: '12px'
      }
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Icon, {
      icon: item.icon,
      mr: "lg"
    }), item.label)), /*#__PURE__*/React__default.default.createElement(designSystem.Button, {
      variant: "text",
      color: "grey40",
      justifyContent: "flex-start",
      width: "100%",
      py: "sm",
      px: "lg",
      mt: "md",
      textAlign: "left",
      onClick: handleLogout,
      style: {
        borderRadius: '12px'
      }
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Icon, {
      icon: "LogOut",
      mr: "lg"
    }), translateButton('logout')))) : null, /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      px: "lg",
      py: "md",
      bg: "#ededed",
      color: "white",
      borderRadius: ".5rem",
      boxShadow: "card",
      width: "100%",
      style: {
        cursor: 'pointer'
      },
      onClick: handleCardToggle
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      display: "flex",
      alignItems: "center"
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Avatar, {
      src: currentAdmin.avatarUrl,
      alt: displayName,
      size: "lg",
      mr: "md"
    }, avatarInitial), /*#__PURE__*/React__default.default.createElement(designSystem.Box, null, /*#__PURE__*/React__default.default.createElement(designSystem.Text, {
      color: "black",
      fontWeight: "bold"
    }, displayName), email ? /*#__PURE__*/React__default.default.createElement(designSystem.Text, {
      color: "#4a4a4a",
      fontSize: "sm"
    }, email) : null)), /*#__PURE__*/React__default.default.createElement(designSystem.Icon, {
      icon: isMenuOpen ? 'ChevronUp' : 'ChevronDown',
      color: "grey40"
    })));
  };

  const NAVBAR_FALLBACK_STYLE = Object.freeze({
    height: '64px',
    borderBottom: '1px solid transparent',
    backgroundColor: '#ffffff',
    display: 'flex',
    alignItems: 'center'
  });
  const getNavBarStyle = () => {
    if (typeof window === 'undefined') {
      return {
        ...NAVBAR_FALLBACK_STYLE
      };
    }
    const theme = window.THEME;
    return {
      height: theme?.sizes?.navbarHeight ?? NAVBAR_FALLBACK_STYLE.height,
      borderBottom: theme?.borders?.default ?? NAVBAR_FALLBACK_STYLE.borderBottom,
      backgroundColor: theme?.colors?.container ?? NAVBAR_FALLBACK_STYLE.backgroundColor,
      display: NAVBAR_FALLBACK_STYLE.display,
      alignItems: NAVBAR_FALLBACK_STYLE.alignItems
    };
  };
  const readSnapshot = () => {
    if (typeof window === 'undefined') {
      return {};
    }
    const fallback = {};
    return window.REDUX_STATE ?? fallback;
  };
  const TopBar = ({
    toggleSidebar
  }) => {
    const snapshot = React$1.useMemo(() => readSnapshot(), []);
    const [themeState, setThemeState] = React$1.useState(snapshot.theme ?? null);
    React$1.useEffect(() => {
      const savedTheme = localStorage.getItem('adminjs-theme');
      if (savedTheme && themeState?.availableThemes) {
        const theme = themeState.availableThemes.find(t => t.id === savedTheme);
        if (theme) {
          setThemeState({
            ...theme,
            availableThemes: themeState.availableThemes
          });
        }
      }
    }, []);

    // const session: AdminSessionState | null = snapshot.session ?? null;
    // const paths: PathsState = snapshot.paths ?? {};
    const branding = snapshot.branding ?? {};
    const versions = snapshot.versions ?? {};
    const navBarStyle = React$1.useMemo(() => getNavBarStyle(), []);
    const isDarkMode = themeState?.id === 'dark';
    const handleToggle = React$1.useCallback(() => {
      const available = themeState?.availableThemes ?? [];
      const lightTheme = available.find(t => t.id === 'light');
      const darkTheme = available.find(t => t.id === 'dark');
      if (!lightTheme || !darkTheme) return;
      const nextTheme = isDarkMode ? lightTheme : darkTheme;

      // Update AdminJS state directly
      if (window.REDUX_STATE) {
        window.REDUX_STATE.theme = {
          ...nextTheme,
          availableThemes: available
        };
      }
      localStorage.setItem('adminjs-theme', nextTheme.id);
      setThemeState({
        ...nextTheme,
        availableThemes: available
      });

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

    const companyName = typeof branding.companyName === 'string' && branding.companyName.length ? branding.companyName : null;
    const adminVersion = typeof versions.admin === 'string' && versions.admin.length ? versions.admin : undefined;
    const appVersion = typeof versions.app === 'string' && versions.app.length ? versions.app : undefined;
    // const sessionEmail =
    //   typeof session?.email === 'string' && session.email.length
    //     ? session.email
    //     : undefined;

    return /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      "data-css": "topbar",
      className: designSystem.cssClass('NavBar'),
      display: "flex",
      alignItems: "center",
      style: {
        ...navBarStyle,
        paddingBottom: '1.1rem',
        paddingTop: '1.1rem'
      }
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      py: "lg",
      px: ['default', 'lg'],
      onClick: toggleSidebar,
      display: ['block', 'block', 'block', 'block', 'none'],
      style: {
        cursor: 'pointer'
      }
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Icon, {
      icon: "Menu",
      size: 24
    })), /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      flex: true,
      flexGrow: 1,
      px: "xxl"
    }, companyName ? /*#__PURE__*/React__default.default.createElement(designSystem.Text, {
      fontWeight: "bold"
    }, companyName) : null, (adminVersion || appVersion) && /*#__PURE__*/React__default.default.createElement(designSystem.Text, {
      variant: "xs",
      color: "grey60"
    }, adminVersion ? `Admin ${adminVersion}` : '', appVersion ? ` · App ${appVersion}` : '')), /*#__PURE__*/React__default.default.createElement(designSystem.Button, {
      size: "sm",
      variant: "text",
      mr: "lg",
      onClick: handleToggle
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Icon, {
      icon: isDarkMode ? 'Sun' : 'Moon',
      mr: "sm"
    })));
  };

  const RelationShow = ({
    property,
    record
  }) => {
    const value = record.params[property.path];
    if (!value || Array.isArray(value) && value.length === 0) {
      return /*#__PURE__*/React__default.default.createElement("div", {
        style: {
          color: '#999',
          fontStyle: 'italic'
        }
      }, "No data available");
    }

    // Handle array of objects (like memberships, goals)
    if (Array.isArray(value)) {
      return /*#__PURE__*/React__default.default.createElement("div", {
        style: {
          border: '1px solid #e0e0e0',
          borderRadius: '4px',
          padding: '12px'
        }
      }, /*#__PURE__*/React__default.default.createElement("h4", {
        style: {
          margin: '0 0 12px 0',
          color: '#333'
        }
      }, property.label, " (", value.length, " items)"), /*#__PURE__*/React__default.default.createElement("div", {
        style: {
          maxHeight: '300px',
          overflowY: 'auto'
        }
      }, value.slice(0, 10).map((item, index) => /*#__PURE__*/React__default.default.createElement("div", {
        key: index,
        style: {
          marginBottom: '8px',
          padding: '8px',
          backgroundColor: '#f8f9fa',
          borderRadius: '3px',
          fontSize: '13px'
        }
      }, Object.entries(value).map(([key, val]) => /*#__PURE__*/React__default.default.createElement("div", {
        key: key,
        style: {
          marginBottom: '4px'
        }
      }, /*#__PURE__*/React__default.default.createElement("strong", null, key, ":"), key === 'status' ? /*#__PURE__*/React__default.default.createElement("span", {
        style: {
          marginLeft: '8px',
          padding: '2px 6px',
          borderRadius: '3px',
          backgroundColor: val === 'ACTIVE' ? '#d4edda' : '#f8d7da',
          color: val === 'ACTIVE' ? '#155724' : '#721c24',
          fontSize: '11px'
        }
      }, String(val)) : /*#__PURE__*/React__default.default.createElement("span", {
        style: {
          marginLeft: '8px'
        }
      }, String(val))))))), value.length > 10 && /*#__PURE__*/React__default.default.createElement("div", {
        style: {
          color: '#666',
          fontSize: '12px',
          marginTop: '8px'
        }
      }, "Showing first 10 of ", value.length, " items"));
    }

    // Handle single object
    return /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        border: '1px solid #e0e0e0',
        borderRadius: '4px',
        padding: '12px'
      }
    }, Object.entries(value).map(([key, val]) => /*#__PURE__*/React__default.default.createElement("div", {
      key: key,
      style: {
        marginBottom: '8px'
      }
    }, /*#__PURE__*/React__default.default.createElement("strong", null, key, ":"), ' ', /*#__PURE__*/React__default.default.createElement("span", {
      style: {
        marginLeft: '8px'
      }
    }, String(val)))));
  };

  const CreateRoomForm$1 = () => {
    const [formData, setFormData] = React$1.useState({
      code: '',
      title: '',
      subtitle: '',
      price: '',
      period: '',
      badge: '',
      second_badge: '',
      features: '',
      buttonText: '',
      isActive: true
    });
    const [loading, setLoading] = React$1.useState(false);
    const addNotice = adminjs.useNotice();
    const handleSubmit = async e => {
      e.preventDefault();
      setLoading(true);
      try {
        const api = new adminjs.ApiClient();
        await api.resourceAction({
          resourceId: 'SubscriptionPlan',
          actionName: 'new',
          data: formData
        });
        addNotice({
          message: 'Plan created successfully!',
          type: 'success'
        });
        window.location.href = '/admin/resources/SubscriptionPlan';
      } catch (error) {
        console.error('Error creating plan:', error);
        addNotice({
          message: 'Failed to create plan',
          type: 'error'
        });
      } finally {
        setLoading(false);
      }
    };
    return /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      variant: "white",
      p: "xl"
    }, /*#__PURE__*/React__default.default.createElement("form", {
      onSubmit: e => {
        void handleSubmit(e);
      }
    }, /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Plan Code"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      value: formData.code,
      onChange: e => setFormData({
        ...formData,
        code: e.target.value
      }),
      required: true
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Title"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      value: formData.title,
      onChange: e => setFormData({
        ...formData,
        title: e.target.value
      }),
      required: true
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Subtitle"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      value: formData.subtitle,
      onChange: e => setFormData({
        ...formData,
        subtitle: e.target.value
      }),
      required: true
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Price"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      type: "number",
      step: "0.01",
      value: formData.price,
      onChange: e => setFormData({
        ...formData,
        price: e.target.value
      }),
      required: true
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Period"), /*#__PURE__*/React__default.default.createElement("select", {
      value: formData.period,
      onChange: e => setFormData({
        ...formData,
        period: e.target.value
      }),
      style: {
        width: '100%',
        padding: '8px'
      }
    }, /*#__PURE__*/React__default.default.createElement("option", {
      value: "month"
    }, "Monthly"), /*#__PURE__*/React__default.default.createElement("option", {
      value: "year"
    }, "Yearly"))), /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      display: "flex",
      style: {
        gap: '1.5rem'
      }
    }, /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, null, "Badge"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      value: formData.badge,
      onChange: e => setFormData({
        ...formData,
        badge: e.target.value
      })
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, null, "Second Badge"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      value: formData.second_badge,
      onChange: e => setFormData({
        ...formData,
        second_badge: e.target.value
      })
    }))), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, null, "Features (comma-separated)"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      value: formData.features,
      onChange: e => setFormData({
        ...formData,
        features: e.target.value
      }),
      placeholder: "Feature 1, Feature 2, Feature 3"
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Button Text"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      value: formData.buttonText,
      onChange: e => setFormData({
        ...formData,
        buttonText: e.target.value
      }),
      required: true
    })), /*#__PURE__*/React__default.default.createElement(designSystem.Button, {
      type: "submit",
      disabled: loading,
      variant: "outlined"
    }, loading ? 'Creating...' : 'Create Plan')));
  };

  const CreateRoomForm = () => {
    const [currentAdmin] = adminjs.useCurrentAdmin();
    const [formData, setFormData] = React$1.useState({
      name: '',
      topic: '',
      description: '',
      privacy: '',
      roomType: '',
      capacity: '',
      focusMinutes: '',
      breakMinutes: '',
      thumbnailUrl: '',
      accessCode: '',
      isFeatured: false,
      creatorId: currentAdmin?.id
    });
    const [loading, setLoading] = React$1.useState(false);
    const addNotice = adminjs.useNotice();
    const handleSubmit = async e => {
      e.preventDefault();
      setLoading(true);
      try {
        const api = new adminjs.ApiClient();
        const room = await api.resourceAction({
          resourceId: 'Room',
          actionName: 'new',
          data: formData
        });
        if (!room) {
          addNotice({
            message: 'Room created unsuccessfully!',
            type: 'error'
          });
          throw new Error('Room creation failed');
        }
        addNotice({
          message: 'Room created successfully!',
          type: 'success'
        });
        window.location.href = '/admin/resources/Room';
      } catch (error) {
        console.error('Error creating room:', error);
        addNotice({
          message: 'Failed to create room',
          type: 'error'
        });
      } finally {
        setLoading(false);
      }
    };
    return /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      variant: "white",
      p: "xl"
    }, /*#__PURE__*/React__default.default.createElement("form", {
      onSubmit: e => {
        void handleSubmit(e);
      }
    }, /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Room Name"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      value: formData.name,
      onChange: e => setFormData({
        ...formData,
        name: e.target.value
      }),
      required: true
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Topic"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      value: formData.topic,
      onChange: e => setFormData({
        ...formData,
        topic: e.target.value
      }),
      required: true
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, null, "Description"), /*#__PURE__*/React__default.default.createElement(designSystem.TextArea, {
      value: formData.description,
      onChange: e => setFormData({
        ...formData,
        description: e.target.value
      }),
      style: {
        width: '100%'
      }
    })), /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      display: "flex",
      style: {
        gap: '1.5rem'
      }
    }, /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Privacy"), /*#__PURE__*/React__default.default.createElement("select", {
      value: formData.privacy,
      onChange: e => setFormData({
        ...formData,
        privacy: e.target.value
      }),
      style: {
        width: '100%',
        padding: '8px'
      }
    }, /*#__PURE__*/React__default.default.createElement("option", {
      value: "PUBLIC"
    }, "Public"), /*#__PURE__*/React__default.default.createElement("option", {
      value: "PRIVATE"
    }, "Private"))), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Room Type"), /*#__PURE__*/React__default.default.createElement("select", {
      value: formData.roomType,
      onChange: e => setFormData({
        ...formData,
        roomType: e.target.value
      }),
      style: {
        width: '100%',
        padding: '8px'
      }
    }, /*#__PURE__*/React__default.default.createElement("option", {
      value: "SOLO_STUDY"
    }, "Solo Study"), /*#__PURE__*/React__default.default.createElement("option", {
      value: "OPEN_STUDY"
    }, "Open Study"), /*#__PURE__*/React__default.default.createElement("option", {
      value: "GROUP_STUDY"
    }, "Group Study"), /*#__PURE__*/React__default.default.createElement("option", {
      value: "POMODORO"
    }, "Pomodoro")))), /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      display: "flex",
      style: {
        gap: '1.5rem'
      }
    }, /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Capacity"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      type: "number",
      min: "1",
      value: formData.capacity,
      onChange: e => setFormData({
        ...formData,
        capacity: e.target.value
      }),
      required: true
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, {
      required: true
    }, "Focus Minutes"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      type: "number",
      min: "1",
      value: formData.focusMinutes,
      onChange: e => setFormData({
        ...formData,
        focusMinutes: e.target.value
      }),
      required: true
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, null, "Break Minutes"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      type: "number",
      min: "0",
      value: formData.breakMinutes,
      onChange: e => setFormData({
        ...formData,
        breakMinutes: e.target.value
      })
    }))), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, null, "Thumbnail URL"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      type: "url",
      value: formData.thumbnailUrl,
      onChange: e => setFormData({
        ...formData,
        thumbnailUrl: e.target.value
      })
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, null, "Access Code (for private rooms)"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      value: formData.accessCode,
      onChange: e => setFormData({
        ...formData,
        accessCode: e.target.value
      })
    })), /*#__PURE__*/React__default.default.createElement(designSystem.FormGroup, null, /*#__PURE__*/React__default.default.createElement(designSystem.Label, null, /*#__PURE__*/React__default.default.createElement("input", {
      type: "checkbox",
      checked: formData.isFeatured,
      onChange: e => setFormData({
        ...formData,
        isFeatured: e.target.checked
      }),
      style: {
        marginRight: '8px'
      }
    }), "Featured Room")), /*#__PURE__*/React__default.default.createElement(designSystem.Button, {
      type: "submit",
      disabled: loading,
      variant: "outlined"
    }, loading ? 'Creating...' : 'Create Room')));
  };

  function _extends() {
    return _extends = Object.assign ? Object.assign.bind() : function (n) {
      for (var e = 1; e < arguments.length; e++) {
        var t = arguments[e];
        for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]);
      }
      return n;
    }, _extends.apply(null, arguments);
  }

  const ImageRenderer = ({
    record,
    param = 'avatarUrl',
    alt,
    width,
    height,
    maxWidth = 200,
    circle = false,
    style = {},
    fallback = null
  }) => {
    const url = record?.params?.[param];
    const src = url || fallback;
    if (!src) return null;
    const finalStyle = {
      maxWidth,
      width,
      height,
      objectFit: 'cover',
      borderRadius: circle ? '50%' : undefined,
      ...style
    };
    return /*#__PURE__*/React__default.default.createElement("img", {
      src: src,
      alt: alt ?? param,
      style: finalStyle
    });
  };

  const AvatarShow = props => /*#__PURE__*/React__default.default.createElement(ImageRenderer, _extends({}, props, {
    param: "avatarUrl",
    alt: "Avatar",
    maxWidth: 200,
    circle: true
  }));

  const FlagShow = props => /*#__PURE__*/React__default.default.createElement(ImageRenderer, _extends({}, props, {
    param: "countryFlag",
    alt: "Country Flag",
    maxWidth: 100
  }));

  const IconShow = props => /*#__PURE__*/React__default.default.createElement(ImageRenderer, _extends({}, props, {
    param: "icon",
    alt: "Icon",
    maxWidth: 100
  }));

  const CRITERIA_TYPES = [{
    value: 'TASKS_COMPLETED',
    label: 'Tasks Completed'
  }, {
    value: 'GOALS_COMPLETED',
    label: 'Goals Completed'
  }, {
    value: 'STUDY_HOURS',
    label: 'Study Hours'
  }, {
    value: 'COURSES_COMPLETED',
    label: 'Courses Completed'
  }, {
    value: 'TASK_COMPLETION_RATE',
    label: 'Task Completion Rate (%)'
  }, {
    value: 'GOAL_COMPLETION_RATE',
    label: 'Goal Completion Rate (%)'
  }];
  const AchievementCriteriaEdit = ({
    onChange,
    value
  }) => {
    const [criteria, setCriteria] = React$1.useState([{
      type: 'TASKS_COMPLETED',
      value: 0
    }]);
    React$1.useEffect(() => {
      if (Array.isArray(value)) {
        setCriteria(value);
      } else if (typeof value === 'string' && value) {
        try {
          const parsed = JSON.parse(value);
          setCriteria(Array.isArray(parsed) ? parsed : [parsed]);
        } catch {
          setCriteria([{
            type: 'TASKS_COMPLETED',
            value: 0
          }]);
        }
      } else if (value && typeof value === 'object') {
        setCriteria([value]);
      }
    }, [value]);
    React$1.useEffect(() => {
      onChange(JSON.stringify(criteria));
    }, [criteria, onChange]);
    const handleTypeChange = (index, selected) => {
      const newCriteria = [...criteria];
      newCriteria[index].type = selected;
      setCriteria(newCriteria);
    };
    const handleValueChange = (index, val) => {
      const newCriteria = [...criteria];
      newCriteria[index].value = val;
      setCriteria(newCriteria);
    };
    const addCriteria = () => {
      setCriteria([...criteria, {
        type: 'TASKS_COMPLETED',
        value: 0
      }]);
    };
    const removeCriteria = index => {
      setCriteria(criteria.filter((_, i) => i !== index));
    };
    return /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      width: "100%"
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      display: "flex",
      justifyContent: "flex-end"
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Button, {
      variant: "primary",
      type: "button",
      onClick: addCriteria
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Icon, {
      icon: "Plus",
      mr: "sm"
    }), "Add Criteria")), /*#__PURE__*/React__default.default.createElement(designSystem.Box, null, criteria.map((crit, index) => /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      key: index,
      mb: "lg",
      display: "flex",
      alignItems: "end",
      style: {
        gap: '1.5rem'
      }
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      width: "100%"
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Label, null, "Criteria Type"), /*#__PURE__*/React__default.default.createElement(designSystem.Select, {
      options: CRITERIA_TYPES,
      value: crit.type,
      onChange: selected => handleTypeChange(index, selected)
    })), /*#__PURE__*/React__default.default.createElement(designSystem.Box, {
      width: "100%"
    }, /*#__PURE__*/React__default.default.createElement(designSystem.Label, null, "Value"), /*#__PURE__*/React__default.default.createElement(designSystem.Input, {
      type: "number",
      value: crit.value,
      onChange: e => handleValueChange(index, parseInt(e.target.value, 10) || 0),
      min: "0",
      width: "100%"
    })), /*#__PURE__*/React__default.default.createElement(designSystem.Button, {
      type: "button",
      variant: "danger",
      onClick: () => removeCriteria(index)
    }, "Remove")))));
  };

  AdminJS.UserComponents = {};
  AdminJS.UserComponents.Dashboard = Dashboard;
  AdminJS.UserComponents.SubscriptionPage = SubscriptionPage;
  AdminJS.UserComponents.SidebarResourceSection = SidebarResourceSection;
  AdminJS.UserComponents.SidebarFooter = SidebarFooter;
  AdminJS.UserComponents.TopBar = TopBar;
  AdminJS.UserComponents.RelationShow = RelationShow;
  AdminJS.UserComponents.CreatePlanForm = CreateRoomForm$1;
  AdminJS.UserComponents.CreateRoomForm = CreateRoomForm;
  AdminJS.UserComponents.AvatarShow = AvatarShow;
  AdminJS.UserComponents.FlagShow = FlagShow;
  AdminJS.UserComponents.IconShow = IconShow;
  AdminJS.UserComponents.AchievementCriteriaEdit = AchievementCriteriaEdit;

})(AdminJS, AdminJSDesignSystem, React, ReactRedux);
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYnVuZGxlLmpzIiwic291cmNlcyI6WyIuLi9zcmMvdmlldy9kYXNoYm9hcmQvaW5kZXgudHN4IiwiLi4vc3JjL3ZpZXcvY29tcG9uZW50cy9TdWJzY3JpcHRpb25Gb3JtLnRzeCIsIi4uL3NyYy92aWV3L3BhZ2VzL3N1YnNjcmlwdGlvbi1wYWdlLnRzeCIsIi4uL3NyYy92aWV3L2xheW91dC9zaWRlYmFyLXJlc291cmNlLXNlY3Rpb24udHN4IiwiLi4vc3JjL3ZpZXcvbGF5b3V0L3NpZGViYXItZm9vdGVyLnRzeCIsIi4uL3NyYy92aWV3L2xheW91dC90b3AtYmFyLnRzeCIsIi4uL3NyYy9hZG1pbi9jb21wb25lbnRzL3JlbGF0aW9uLXNob3cudHN4IiwiLi4vc3JjL3ZpZXcvY29tcG9uZW50cy9DcmVhdGVQbGFuRm9ybS50c3giLCIuLi9zcmMvdmlldy9jb21wb25lbnRzL0NyZWF0ZVJvb21Gb3JtLnRzeCIsIi4uL3NyYy92aWV3L2NvbXBvbmVudHMvSW1hZ2VSZW5kZXJlci50c3giLCIuLi9zcmMvYWRtaW4vY29tcG9uZW50cy9hdmF0YXItc2hvdy50c3giLCIuLi9zcmMvYWRtaW4vY29tcG9uZW50cy9mbGFnLXNob3cudHN4IiwiLi4vc3JjL2FkbWluL2NvbXBvbmVudHMvaWNvbi1zaG93LnRzeCIsIi4uL3NyYy92aWV3L2NvbXBvbmVudHMvQWNoaWV2ZW1lbnRDcml0ZXJpYUVkaXQudHN4IiwiZW50cnkuanMiXSwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgdXNlVHJhbnNsYXRpb24gfSBmcm9tICdhZG1pbmpzJztcbmltcG9ydCB7XG4gIEJhZGdlLFxuICBCb3gsXG4gIEJ1dHRvbixcbiAgSDEsXG4gIEg1LFxuICBJY29uLFxuICAvLyBJbmZvQm94LFxuICBMYWJlbCxcbiAgVGFibGUsXG4gIFRhYmxlQm9keSxcbiAgVGFibGVDZWxsLFxuICBUYWJsZUhlYWQsXG4gIFRhYmxlUm93LFxuICBUZXh0LFxufSBmcm9tICdAYWRtaW5qcy9kZXNpZ24tc3lzdGVtJztcbmltcG9ydCB7IHVzZUVmZmVjdCwgdXNlTWVtbywgdXNlU3RhdGUgfSBmcm9tICdyZWFjdCc7XG5cbnR5cGUgRGFzaGJvYXJkVXNlciA9IHtcbiAgaWQ6IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICBlbWFpbDogc3RyaW5nO1xuICBqb2luZWRBdDogc3RyaW5nO1xuICBzdGF0dXM/OiAnQWN0aXZlJyB8ICdJbnZpdGVkJyB8ICdTdXNwZW5kZWQnO1xufTtcblxudHlwZSBEYXNoYm9hcmRTZXNzaW9uID0ge1xuICBpZDogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBpbnN0cnVjdG9yOiBzdHJpbmc7XG4gIHN0YXJ0VGltZTogc3RyaW5nO1xuICBzdGF0dXM/OiAnU2NoZWR1bGVkJyB8ICdMaXZlJyB8ICdDb21wbGV0ZWQnO1xufTtcblxudHlwZSBEYXNoYm9hcmROb3RpZmljYXRpb24gPSB7XG4gIGlkOiBzdHJpbmc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGRldGFpbHM6IHN0cmluZztcbiAgc2V2ZXJpdHk/OiAnaW5mbycgfCAnc3VjY2VzcycgfCAnd2FybmluZycgfCAnZGFuZ2VyJztcbn07XG5cbnR5cGUgRGFzaGJvYXJkRGF0YSA9IHtcbiAgbWVzc2FnZT86IHN0cmluZztcbiAgdXNlckNvdW50PzogbnVtYmVyO1xuICBhY3RpdmVQcm9ncmFtcz86IG51bWJlcjtcbiAgbW9udGhseVJldmVudWU/OiBudW1iZXI7XG4gIGNvbnZlcnNpb25SYXRlPzogbnVtYmVyO1xuICBuZXdMZWFkcz86IG51bWJlcjtcbiAgcmVjZW50VXNlcnM/OiBEYXNoYm9hcmRVc2VyW107XG4gIHVwY29taW5nU2Vzc2lvbnM/OiBEYXNoYm9hcmRTZXNzaW9uW107XG4gIG5vdGlmaWNhdGlvbnM/OiBEYXNoYm9hcmROb3RpZmljYXRpb25bXTtcbn07XG5cbnR5cGUgTWV0cmljQ2FyZCA9IHtcbiAga2V5OiBzdHJpbmc7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGljb246IHN0cmluZztcbiAgdmFsdWU6IG51bWJlcjtcbiAgZGVzY3JpcHRpb246IHN0cmluZztcbiAgZm9ybWF0OiAnbnVtYmVyJyB8ICdjdXJyZW5jeScgfCAncGVyY2VudCc7XG4gIHRyZW5kOiBudW1iZXI7XG59O1xuXG5jb25zdCBmb3JtYXROdW1iZXIgPSAodmFsdWU6IG51bWJlcikgPT5cbiAgSW50bC5OdW1iZXJGb3JtYXQoJ2VuLVVTJywgeyBub3RhdGlvbjogJ2NvbXBhY3QnIH0pLmZvcm1hdCh2YWx1ZSk7XG5cbmNvbnN0IGZvcm1hdEN1cnJlbmN5ID0gKHZhbHVlOiBudW1iZXIpID0+XG4gIEludGwuTnVtYmVyRm9ybWF0KCdlbi1VUycsIHtcbiAgICBzdHlsZTogJ2N1cnJlbmN5JyxcbiAgICBjdXJyZW5jeTogJ1VTRCcsXG4gICAgbWF4aW11bUZyYWN0aW9uRGlnaXRzOiAwLFxuICB9KS5mb3JtYXQodmFsdWUpO1xuXG5jb25zdCBEYXNoYm9hcmQgPSAoKSA9PiB7XG4gIGNvbnN0IHsgdHJhbnNsYXRlTWVzc2FnZSB9ID0gdXNlVHJhbnNsYXRpb24oKTtcbiAgY29uc3QgW2RhdGEsIHNldERhdGFdID0gdXNlU3RhdGU8RGFzaGJvYXJkRGF0YSB8IG51bGw+KG51bGwpO1xuICAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLXVudXNlZC12YXJzXG4gIGNvbnN0IFtsb2FkaW5nLCBzZXRMb2FkaW5nXSA9IHVzZVN0YXRlKHRydWUpO1xuXG4gIHVzZUVmZmVjdCgoKSA9PiB7XG4gICAgc2V0TG9hZGluZyh0cnVlKTtcbiAgICBmZXRjaCgnL2FkbWluL2FwaS9kYXNoYm9hcmQnKVxuICAgICAgLnRoZW4oKHJlc3BvbnNlKSA9PiByZXNwb25zZS5qc29uKCkpXG4gICAgICAudGhlbigoZGF0YSkgPT4gc2V0RGF0YShkYXRhKSlcbiAgICAgIC5jYXRjaCgoKSA9PiBzZXREYXRhKG51bGwpKVxuICAgICAgLmZpbmFsbHkoKCkgPT4gc2V0TG9hZGluZyhmYWxzZSkpO1xuICB9LCBbXSk7XG5cbiAgY29uc3QgcmVzb2x2ZWQgPSB1c2VNZW1vKCgpID0+IHtcbiAgICByZXR1cm4ge1xuICAgICAgbWVzc2FnZTpcbiAgICAgICAgZGF0YT8ubWVzc2FnZSA/P1xuICAgICAgICAnV2VsY29tZSBiYWNrIHRvIHlvdXIgY29tbWFuZCBjZW50ZXIgZm9yIFRoZSBWaXJ0dWFsIFN0dWR5IEhhbGwuJyxcbiAgICAgIHVzZXJDb3VudDogZGF0YT8udXNlckNvdW50ID8/IDAsXG4gICAgICBhY3RpdmVQcm9ncmFtczogZGF0YT8uYWN0aXZlUHJvZ3JhbXMgPz8gMCxcbiAgICAgIG1vbnRobHlSZXZlbnVlOiBkYXRhPy5tb250aGx5UmV2ZW51ZSA/PyAwLFxuICAgICAgY29udmVyc2lvblJhdGU6IGRhdGE/LmNvbnZlcnNpb25SYXRlID8/IDAsXG4gICAgICBuZXdMZWFkczogZGF0YT8ubmV3TGVhZHMgPz8gMCxcbiAgICAgIHJlY2VudFVzZXJzOiBkYXRhPy5yZWNlbnRVc2VycyA/PyBbXSxcbiAgICAgIHVwY29taW5nU2Vzc2lvbnM6IGRhdGE/LnVwY29taW5nU2Vzc2lvbnMgPz8gW10sXG4gICAgICBub3RpZmljYXRpb25zOiBkYXRhPy5ub3RpZmljYXRpb25zID8/IFtdLFxuICAgIH07XG4gIH0sIFtkYXRhXSk7XG5cbiAgY29uc3QgbWV0cmljczogTWV0cmljQ2FyZFtdID0gW1xuICAgIHtcbiAgICAgIGtleTogJ3RvdGFsLXVzZXJzJyxcbiAgICAgIGxhYmVsOiAnVG90YWwgTGVhcm5lcnMnLFxuICAgICAgaWNvbjogJ1VzZXJzJyxcbiAgICAgIHZhbHVlOiByZXNvbHZlZC51c2VyQ291bnQsXG4gICAgICBkZXNjcmlwdGlvbjogJ0Fjcm9zcyBhbGwgYWN0aXZlIGNvaG9ydHMnLFxuICAgICAgZm9ybWF0OiAnbnVtYmVyJyxcbiAgICAgIHRyZW5kOiAxMixcbiAgICB9LFxuICAgIHtcbiAgICAgIGtleTogJ2FjdGl2ZS1wcm9ncmFtcycsXG4gICAgICBsYWJlbDogJ0FjdGl2ZSBQcm9ncmFtcycsXG4gICAgICBpY29uOiAnTGF5ZXJzJyxcbiAgICAgIHZhbHVlOiByZXNvbHZlZC5hY3RpdmVQcm9ncmFtcyA/PyAwLFxuICAgICAgZGVzY3JpcHRpb246ICdMaXZlIHRyYWNrcyByaWdodCBub3cnLFxuICAgICAgZm9ybWF0OiAnbnVtYmVyJyxcbiAgICAgIHRyZW5kOiA4LFxuICAgIH0sXG4gICAge1xuICAgICAga2V5OiAnbW9udGhseS1yZXZlbnVlJyxcbiAgICAgIGxhYmVsOiAnTW9udGhseSBSZXZlbnVlJyxcbiAgICAgIGljb246ICdEb2xsYXJTaWduJyxcbiAgICAgIHZhbHVlOiByZXNvbHZlZC5tb250aGx5UmV2ZW51ZSA/PyAwLFxuICAgICAgZGVzY3JpcHRpb246ICdQcm9qZWN0ZWQgcGF5b3V0cyB0aGlzIG1vbnRoJyxcbiAgICAgIGZvcm1hdDogJ2N1cnJlbmN5JyxcbiAgICAgIHRyZW5kOiA0LFxuICAgIH0sXG4gICAge1xuICAgICAga2V5OiAnY29udmVyc2lvbi1yYXRlJyxcbiAgICAgIGxhYmVsOiAnTGVhZCBDb252ZXJzaW9uJyxcbiAgICAgIGljb246ICdUcmVuZGluZ1VwJyxcbiAgICAgIHZhbHVlOiByZXNvbHZlZC5jb252ZXJzaW9uUmF0ZSA/PyAwLFxuICAgICAgZGVzY3JpcHRpb246ICdUcmlhbCB0byBlbnJvbGxtZW50IHJhdGlvJyxcbiAgICAgIGZvcm1hdDogJ3BlcmNlbnQnLFxuICAgICAgdHJlbmQ6IC0yLFxuICAgIH0sXG4gICAge1xuICAgICAga2V5OiAnbmV3LWxlYWRzJyxcbiAgICAgIGxhYmVsOiAnTmV3IExlYWRzJyxcbiAgICAgIGljb246ICdUYXJnZXQnLFxuICAgICAgdmFsdWU6IHJlc29sdmVkLm5ld0xlYWRzID8/IDAsXG4gICAgICBkZXNjcmlwdGlvbjogJ0NhcHR1cmVkIGluIHRoZSBsYXN0IDcgZGF5cycsXG4gICAgICBmb3JtYXQ6ICdudW1iZXInLFxuICAgICAgdHJlbmQ6IDE4LFxuICAgIH0sXG4gIF07XG5cbiAgY29uc3QgZm9ybWF0TWV0cmljVmFsdWUgPSAobWV0cmljOiBNZXRyaWNDYXJkKSA9PiB7XG4gICAgaWYgKG1ldHJpYy5mb3JtYXQgPT09ICdjdXJyZW5jeScpIHtcbiAgICAgIHJldHVybiBmb3JtYXRDdXJyZW5jeShtZXRyaWMudmFsdWUpO1xuICAgIH1cbiAgICBpZiAobWV0cmljLmZvcm1hdCA9PT0gJ3BlcmNlbnQnKSB7XG4gICAgICByZXR1cm4gYCR7bWV0cmljLnZhbHVlLnRvRml4ZWQoMSl9JWA7XG4gICAgfVxuICAgIHJldHVybiBmb3JtYXROdW1iZXIobWV0cmljLnZhbHVlKTtcbiAgfTtcblxuICAvLyBjb25zdCBzZXZlcml0eVZhcmlhbnRNYXA6IFJlY29yZDxcbiAgLy8gICBOb25OdWxsYWJsZTxEYXNoYm9hcmROb3RpZmljYXRpb25bJ3NldmVyaXR5J10+LFxuICAvLyAgICdwcmltYXJ5JyB8ICdzdWNjZXNzJyB8ICd3YXJuaW5nJyB8ICdkYW5nZXInXG4gIC8vID4gPSB7XG4gIC8vICAgaW5mbzogJ3ByaW1hcnknLFxuICAvLyAgIHN1Y2Nlc3M6ICdzdWNjZXNzJyxcbiAgLy8gICB3YXJuaW5nOiAnd2FybmluZycsXG4gIC8vICAgZGFuZ2VyOiAnZGFuZ2VyJyxcbiAgLy8gfTtcblxuICByZXR1cm4gKFxuICAgIDxCb3ggdmFyaWFudD1cImdyZXlcIiBwPVwieGxcIj5cbiAgICAgIDxCb3ggbXg9XCJhdXRvXCI+XG4gICAgICAgIDxCb3hcbiAgICAgICAgICBkaXNwbGF5PVwiZmxleFwiXG4gICAgICAgICAganVzdGlmeUNvbnRlbnQ9XCJzcGFjZS1iZXR3ZWVuXCJcbiAgICAgICAgICBhbGlnbkl0ZW1zPVwiY2VudGVyXCJcbiAgICAgICAgICBmbGV4V3JhcD1cIndyYXBcIlxuICAgICAgICAgIGdhcD1cImxnXCJcbiAgICAgICAgICBtYj1cInhsXCJcbiAgICAgICAgPlxuICAgICAgICAgIDxCb3g+XG4gICAgICAgICAgICA8SDEgbWI9XCJzbVwiPnt0cmFuc2xhdGVNZXNzYWdlKCdXZWxjb21lIHRvIERhc2hib2FyZCcpfTwvSDE+XG4gICAgICAgICAgPC9Cb3g+XG4gICAgICAgICAgPEJ1dHRvbiB2YXJpYW50PVwicHJpbWFyeVwiIHNpemU9XCJsZ1wiPlxuICAgICAgICAgICAgPEljb24gaWNvbj1cIlBsdXNcIiBtcj1cInNtXCIgLz5cbiAgICAgICAgICAgIENyZWF0ZSBOZXcgUm9vbVxuICAgICAgICAgIDwvQnV0dG9uPlxuICAgICAgICA8L0JveD5cblxuICAgICAgICA8Qm94XG4gICAgICAgICAgZGlzcGxheT1cImdyaWRcIlxuICAgICAgICAgIGdyaWRUZW1wbGF0ZUNvbHVtbnM9XCJyZXBlYXQoYXV0by1maXQsIG1pbm1heCgyMjBweCwgMWZyKSlcIlxuICAgICAgICAgIGdyaWRHYXA9XCJ4bFwiXG4gICAgICAgID5cbiAgICAgICAgICB7bWV0cmljcy5tYXAoKG1ldHJpYykgPT4gKFxuICAgICAgICAgICAgPEJveFxuICAgICAgICAgICAgICBrZXk9e21ldHJpYy5rZXl9XG4gICAgICAgICAgICAgIHZhcmlhbnQ9XCJ3aGl0ZVwiXG4gICAgICAgICAgICAgIGJvcmRlclJhZGl1cz1cImxnXCJcbiAgICAgICAgICAgICAgYm94U2hhZG93PVwiY2FyZFwiXG4gICAgICAgICAgICAgIHA9XCJ4bFwiXG4gICAgICAgICAgICAgIGRpc3BsYXk9XCJmbGV4XCJcbiAgICAgICAgICAgICAgZmxleERpcmVjdGlvbj1cImNvbHVtblwiXG4gICAgICAgICAgICA+XG4gICAgICAgICAgICAgIDxCb3hcbiAgICAgICAgICAgICAgICBkaXNwbGF5PVwiZmxleFwiXG4gICAgICAgICAgICAgICAgYWxpZ25JdGVtcz1cImNlbnRlclwiXG4gICAgICAgICAgICAgICAganVzdGlmeUNvbnRlbnQ9XCJzcGFjZS1iZXR3ZWVuXCJcbiAgICAgICAgICAgICAgICBtYj1cImxnXCJcbiAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgIDxCb3ggZGlzcGxheT1cImZsZXhcIiBhbGlnbkl0ZW1zPVwiY2VudGVyXCI+XG4gICAgICAgICAgICAgICAgICA8SWNvblxuICAgICAgICAgICAgICAgICAgICBpY29uPXttZXRyaWMuaWNvbn1cbiAgICAgICAgICAgICAgICAgICAgc2l6ZT17MjR9XG4gICAgICAgICAgICAgICAgICAgIGNvbG9yPVwicHJpbWFyeTEwMFwiXG4gICAgICAgICAgICAgICAgICAgIGJnPVwicHJpbWFyeTIwXCJcbiAgICAgICAgICAgICAgICAgICAgcm91bmRlZFxuICAgICAgICAgICAgICAgICAgICBwPVwic21cIlxuICAgICAgICAgICAgICAgICAgICBtcj1cIm1kXCJcbiAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICA8TGFiZWwgbT1cIjBcIiBjb2xvcj1cImdyZXk2MFwiPlxuICAgICAgICAgICAgICAgICAgICB7bWV0cmljLmxhYmVsfVxuICAgICAgICAgICAgICAgICAgPC9MYWJlbD5cbiAgICAgICAgICAgICAgICA8L0JveD5cbiAgICAgICAgICAgICAgICA8QmFkZ2VcbiAgICAgICAgICAgICAgICAgIHZhcmlhbnQ9e21ldHJpYy50cmVuZCA+PSAwID8gJ3N1Y2Nlc3MnIDogJ2Rhbmdlcid9XG4gICAgICAgICAgICAgICAgICBzaXplPVwic21cIlxuICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgIHttZXRyaWMudHJlbmQgPj0gMCA/ICcrJyA6ICcnfVxuICAgICAgICAgICAgICAgICAge21ldHJpYy50cmVuZH0lXG4gICAgICAgICAgICAgICAgPC9CYWRnZT5cbiAgICAgICAgICAgICAgPC9Cb3g+XG4gICAgICAgICAgICAgIDxINSBmb250U2l6ZT1cImgyXCIgbWI9XCJzbVwiPlxuICAgICAgICAgICAgICAgIHtmb3JtYXRNZXRyaWNWYWx1ZShtZXRyaWMpfVxuICAgICAgICAgICAgICA8L0g1PlxuICAgICAgICAgICAgICA8VGV4dCBjb2xvcj1cImdyZXk2MFwiPnttZXRyaWMuZGVzY3JpcHRpb259PC9UZXh0PlxuICAgICAgICAgICAgPC9Cb3g+XG4gICAgICAgICAgKSl9XG4gICAgICAgIDwvQm94PlxuXG4gICAgICAgIHsvKiA8Qm94XG4gICAgICAgICAgbXQ9XCJ4bFwiXG4gICAgICAgICAgZGlzcGxheT1cImdyaWRcIlxuICAgICAgICAgIGdyaWRUZW1wbGF0ZUNvbHVtbnM9XCJyZXBlYXQoYXV0by1maXQsIG1pbm1heCgzMjBweCwgMWZyKSlcIlxuICAgICAgICAgIGdyaWRHYXA9XCJ4bFwiXG4gICAgICAgID5cbiAgICAgICAgICA8Qm94IHZhcmlhbnQ9XCJ3aGl0ZVwiIGJvcmRlclJhZGl1cz1cImxnXCIgYm94U2hhZG93PVwiY2FyZFwiIHA9XCJ4bFwiPlxuICAgICAgICAgICAgPEJveFxuICAgICAgICAgICAgICBkaXNwbGF5PVwiZmxleFwiXG4gICAgICAgICAgICAgIGp1c3RpZnlDb250ZW50PVwic3BhY2UtYmV0d2VlblwiXG4gICAgICAgICAgICAgIGFsaWduSXRlbXM9XCJjZW50ZXJcIlxuICAgICAgICAgICAgICBtYj1cImxnXCJcbiAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgPEg1IG09XCIwXCI+VXBjb21pbmcgc2Vzc2lvbnM8L0g1PlxuICAgICAgICAgICAgICA8QnV0dG9uIHZhcmlhbnQ9XCJ0ZXh0XCI+XG4gICAgICAgICAgICAgICAgVmlldyBjYWxlbmRhclxuICAgICAgICAgICAgICAgIDxJY29uIGljb249XCJBcnJvd1JpZ2h0XCIgbWw9XCJzbVwiIC8+XG4gICAgICAgICAgICAgIDwvQnV0dG9uPlxuICAgICAgICAgICAgPC9Cb3g+XG4gICAgICAgICAgICA8VGFibGU+XG4gICAgICAgICAgICAgIDxUYWJsZUhlYWQ+XG4gICAgICAgICAgICAgICAgPFRhYmxlUm93PlxuICAgICAgICAgICAgICAgICAgPFRhYmxlQ2VsbD5TZXNzaW9uPC9UYWJsZUNlbGw+XG4gICAgICAgICAgICAgICAgICA8VGFibGVDZWxsPkhvc3Q8L1RhYmxlQ2VsbD5cbiAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGw+VGltZTwvVGFibGVDZWxsPlxuICAgICAgICAgICAgICAgICAgPFRhYmxlQ2VsbCB0ZXh0QWxpZ249XCJyaWdodFwiPlN0YXR1czwvVGFibGVDZWxsPlxuICAgICAgICAgICAgICAgIDwvVGFibGVSb3c+XG4gICAgICAgICAgICAgIDwvVGFibGVIZWFkPlxuICAgICAgICAgICAgICA8VGFibGVCb2R5PlxuICAgICAgICAgICAgICAgIHtyZXNvbHZlZC51cGNvbWluZ1Nlc3Npb25zLm1hcCgoc2Vzc2lvbikgPT4gKFxuICAgICAgICAgICAgICAgICAgPFRhYmxlUm93IGtleT17c2Vzc2lvbi5pZH0+XG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGw+XG4gICAgICAgICAgICAgICAgICAgICAgPFRleHQgZm9udFdlaWdodD1cImJvbGRcIj57c2Vzc2lvbi50aXRsZX08L1RleHQ+XG4gICAgICAgICAgICAgICAgICAgIDwvVGFibGVDZWxsPlxuICAgICAgICAgICAgICAgICAgICA8VGFibGVDZWxsPntzZXNzaW9uLmluc3RydWN0b3J9PC9UYWJsZUNlbGw+XG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGw+e3Nlc3Npb24uc3RhcnRUaW1lfTwvVGFibGVDZWxsPlxuICAgICAgICAgICAgICAgICAgICA8VGFibGVDZWxsIHRleHRBbGlnbj1cInJpZ2h0XCI+XG4gICAgICAgICAgICAgICAgICAgICAgPEJhZGdlXG4gICAgICAgICAgICAgICAgICAgICAgICB2YXJpYW50PXtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgc2Vzc2lvbi5zdGF0dXMgPT09ICdMaXZlJ1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgID8gJ3N1Y2Nlc3MnXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgOiBzZXNzaW9uLnN0YXR1cyA9PT0gJ0NvbXBsZXRlZCdcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgID8gJ3NlY29uZGFyeSdcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDogJ2luZm8nXG4gICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgICBzaXplPVwic21cIlxuICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgIHtzZXNzaW9uLnN0YXR1c31cbiAgICAgICAgICAgICAgICAgICAgICA8L0JhZGdlPlxuICAgICAgICAgICAgICAgICAgICA8L1RhYmxlQ2VsbD5cbiAgICAgICAgICAgICAgICAgIDwvVGFibGVSb3c+XG4gICAgICAgICAgICAgICAgKSl9XG4gICAgICAgICAgICAgIDwvVGFibGVCb2R5PlxuICAgICAgICAgICAgPC9UYWJsZT5cbiAgICAgICAgICA8L0JveD5cblxuICAgICAgICAgIDxCb3ggdmFyaWFudD1cIndoaXRlXCIgYm9yZGVyUmFkaXVzPVwibGdcIiBib3hTaGFkb3c9XCJjYXJkXCIgcD1cInhsXCI+XG4gICAgICAgICAgICA8SDUgbWI9XCJsZ1wiPkFsZXJ0cyAmYW1wOyBub3RpY2VzPC9INT5cbiAgICAgICAgICAgIDxCb3ggZGlzcGxheT1cImZsZXhcIiBmbGV4RGlyZWN0aW9uPVwiY29sdW1uXCIgZ2FwPVwibGdcIj5cbiAgICAgICAgICAgICAge3Jlc29sdmVkLm5vdGlmaWNhdGlvbnMubWFwKChub3RpZmljYXRpb24pID0+IChcbiAgICAgICAgICAgICAgICA8SW5mb0JveFxuICAgICAgICAgICAgICAgICAga2V5PXtub3RpZmljYXRpb24uaWR9XG4gICAgICAgICAgICAgICAgICB0aXRsZT17bm90aWZpY2F0aW9uLnRpdGxlfVxuICAgICAgICAgICAgICAgICAgdmFyaWFudD1cIndoaXRlXCJcbiAgICAgICAgICAgICAgICAgIGlsbHVzdHJhdGlvbj17XG4gICAgICAgICAgICAgICAgICAgIDxJY29uIGljb249XCJCZWxsXCIgc2l6ZT17MjR9IGNvbG9yPVwicHJpbWFyeTEwMFwiIC8+XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgPFRleHQgY29sb3I9XCJncmV5NjBcIiBtYj1cInNtXCI+XG4gICAgICAgICAgICAgICAgICAgIHtub3RpZmljYXRpb24uZGV0YWlsc31cbiAgICAgICAgICAgICAgICAgIDwvVGV4dD5cbiAgICAgICAgICAgICAgICAgIHtub3RpZmljYXRpb24uc2V2ZXJpdHkgPyAoXG4gICAgICAgICAgICAgICAgICAgIDxCYWRnZVxuICAgICAgICAgICAgICAgICAgICAgIHZhcmlhbnQ9e3NldmVyaXR5VmFyaWFudE1hcFtub3RpZmljYXRpb24uc2V2ZXJpdHldfVxuICAgICAgICAgICAgICAgICAgICAgIHNpemU9XCJzbVwiXG4gICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICB7bm90aWZpY2F0aW9uLnNldmVyaXR5LnRvVXBwZXJDYXNlKCl9XG4gICAgICAgICAgICAgICAgICAgIDwvQmFkZ2U+XG4gICAgICAgICAgICAgICAgICApIDogbnVsbH1cbiAgICAgICAgICAgICAgICA8L0luZm9Cb3g+XG4gICAgICAgICAgICAgICkpfVxuICAgICAgICAgICAgPC9Cb3g+XG4gICAgICAgICAgPC9Cb3g+XG4gICAgICAgIDwvQm94PiAqL31cblxuICAgICAgICA8Qm94IHZhcmlhbnQ9XCJ3aGl0ZVwiIGJvcmRlclJhZGl1cz1cImxnXCIgYm94U2hhZG93PVwiY2FyZFwiIHA9XCJ4bFwiIG10PVwieGxcIj5cbiAgICAgICAgICA8Qm94XG4gICAgICAgICAgICBkaXNwbGF5PVwiZmxleFwiXG4gICAgICAgICAgICBqdXN0aWZ5Q29udGVudD1cInNwYWNlLWJldHdlZW5cIlxuICAgICAgICAgICAgYWxpZ25JdGVtcz1cImNlbnRlclwiXG4gICAgICAgICAgICBtYj1cImxnXCJcbiAgICAgICAgICA+XG4gICAgICAgICAgICA8SDUgbT1cIjBcIj5SZWNlbnQgbWVtYmVyczwvSDU+XG4gICAgICAgICAgICA8QnV0dG9uIHZhcmlhbnQ9XCJvdXRsaW5lZFwiPlxuICAgICAgICAgICAgICBFeHBvcnQgbGlzdFxuICAgICAgICAgICAgICA8SWNvbiBpY29uPVwiRG93bmxvYWRcIiBtbD1cInNtXCIgLz5cbiAgICAgICAgICAgIDwvQnV0dG9uPlxuICAgICAgICAgIDwvQm94PlxuICAgICAgICAgIDxUYWJsZT5cbiAgICAgICAgICAgIDxUYWJsZUhlYWQ+XG4gICAgICAgICAgICAgIDxUYWJsZVJvdz5cbiAgICAgICAgICAgICAgICA8VGFibGVDZWxsPk5hbWU8L1RhYmxlQ2VsbD5cbiAgICAgICAgICAgICAgICA8VGFibGVDZWxsPkVtYWlsPC9UYWJsZUNlbGw+XG4gICAgICAgICAgICAgICAgPFRhYmxlQ2VsbD5Kb2luZWQ8L1RhYmxlQ2VsbD5cbiAgICAgICAgICAgICAgICA8VGFibGVDZWxsIHRleHRBbGlnbj1cInJpZ2h0XCI+U3RhdHVzPC9UYWJsZUNlbGw+XG4gICAgICAgICAgICAgIDwvVGFibGVSb3c+XG4gICAgICAgICAgICA8L1RhYmxlSGVhZD5cbiAgICAgICAgICAgIDxUYWJsZUJvZHk+XG4gICAgICAgICAgICAgIHtyZXNvbHZlZC5yZWNlbnRVc2Vycy5sZW5ndGggPiAwID8gKFxuICAgICAgICAgICAgICAgIHJlc29sdmVkLnJlY2VudFVzZXJzLm1hcCgodXNlcikgPT4gKFxuICAgICAgICAgICAgICAgICAgPFRhYmxlUm93IGtleT17dXNlci5pZH0+XG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGw+XG4gICAgICAgICAgICAgICAgICAgICAgPFRleHQgZm9udFdlaWdodD1cImJvbGRcIj57dXNlci5uYW1lfTwvVGV4dD5cbiAgICAgICAgICAgICAgICAgICAgPC9UYWJsZUNlbGw+XG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGw+e3VzZXIuZW1haWx9PC9UYWJsZUNlbGw+XG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGw+e3VzZXIuam9pbmVkQXR9PC9UYWJsZUNlbGw+XG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGwgdGV4dEFsaWduPVwicmlnaHRcIj5cbiAgICAgICAgICAgICAgICAgICAgICB7dXNlci5zdGF0dXMgPyAoXG4gICAgICAgICAgICAgICAgICAgICAgICA8QmFkZ2VcbiAgICAgICAgICAgICAgICAgICAgICAgICAgdmFyaWFudD17XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdXNlci5zdGF0dXMgPT09ICdBY3RpdmUnXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICA/ICdzdWNjZXNzJ1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgOiB1c2VyLnN0YXR1cyA9PT0gJ0ludml0ZWQnXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgID8gJ2luZm8nXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDogJ2RhbmdlcidcbiAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICBzaXplPVwic21cIlxuICAgICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgICB7dXNlci5zdGF0dXN9XG4gICAgICAgICAgICAgICAgICAgICAgICA8L0JhZGdlPlxuICAgICAgICAgICAgICAgICAgICAgICkgOiAoXG4gICAgICAgICAgICAgICAgICAgICAgICAn4oCUJ1xuICAgICAgICAgICAgICAgICAgICAgICl9XG4gICAgICAgICAgICAgICAgICAgIDwvVGFibGVDZWxsPlxuICAgICAgICAgICAgICAgICAgPC9UYWJsZVJvdz5cbiAgICAgICAgICAgICAgICApKVxuICAgICAgICAgICAgICApIDogKFxuICAgICAgICAgICAgICAgIDxUYWJsZVJvdz5cbiAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGwgY29sU3Bhbj17NH0gdGV4dEFsaWduPVwiY2VudGVyXCI+XG4gICAgICAgICAgICAgICAgICAgIDxUZXh0IGNvbG9yPVwiZ3JleTYwXCI+Tm8gdXNlcnMgZm91bmQ8L1RleHQ+XG4gICAgICAgICAgICAgICAgICA8L1RhYmxlQ2VsbD5cbiAgICAgICAgICAgICAgICA8L1RhYmxlUm93PlxuICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgPC9UYWJsZUJvZHk+XG4gICAgICAgICAgPC9UYWJsZT5cbiAgICAgICAgPC9Cb3g+XG4gICAgICA8L0JveD5cbiAgICA8L0JveD5cbiAgKTtcbn07XG5cbmV4cG9ydCBkZWZhdWx0IERhc2hib2FyZDtcbiIsImltcG9ydCBSZWFjdCwgeyB1c2VTdGF0ZSB9IGZyb20gJ3JlYWN0JztcblxuaW50ZXJmYWNlIFBsYW4ge1xuICBpZDogc3RyaW5nO1xuICBjb2RlOiBzdHJpbmc7XG4gIG5hbWU6IHN0cmluZztcbiAgZGVzY3JpcHRpb246IHN0cmluZztcbiAgcHJpY2VNb250aGx5OiBudW1iZXI7XG4gIHByaWNlWWVhcmx5OiBudW1iZXI7XG4gIGZlYXR1cmVzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXIgfCBzdHJpbmc+O1xufVxuXG5pbnRlcmZhY2UgU3Vic2NyaXB0aW9uRm9ybVByb3BzIHtcbiAgcGxhbnM6IFBsYW5bXTtcbiAgdXNlcklkOiBzdHJpbmc7XG4gIG9uU3VjY2VzczogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IFN1YnNjcmlwdGlvbkZvcm06IFJlYWN0LkZDPFN1YnNjcmlwdGlvbkZvcm1Qcm9wcz4gPSAoe1xuICBwbGFucyxcbiAgdXNlcklkLFxuICBvblN1Y2Nlc3MsXG59KSA9PiB7XG4gIGNvbnN0IFtzZWxlY3RlZFBsYW4sIHNldFNlbGVjdGVkUGxhbl0gPSB1c2VTdGF0ZTxQbGFuIHwgbnVsbD4obnVsbCk7XG4gIGNvbnN0IFtiaWxsaW5nQ3ljbGUsIHNldEJpbGxpbmdDeWNsZV0gPSB1c2VTdGF0ZTwnTU9OVEhMWScgfCAnWUVBUkxZJz4oXG4gICAgJ01PTlRITFknLFxuICApO1xuICBjb25zdCBbbG9hZGluZywgc2V0TG9hZGluZ10gPSB1c2VTdGF0ZShmYWxzZSk7XG5cbiAgY29uc3QgaGFuZGxlU3Vic2NyaWJlID0gYXN5bmMgKCkgPT4ge1xuICAgIGlmICghc2VsZWN0ZWRQbGFuKSByZXR1cm47XG5cbiAgICBzZXRMb2FkaW5nKHRydWUpO1xuICAgIHRyeSB7XG4gICAgICAvLyBDcmVhdGUgc3Vic2NyaXB0aW9uXG4gICAgICBjb25zdCBzdWJzY3JpcHRpb25SZXNwb25zZSA9IGF3YWl0IGZldGNoKCcvYXBpL3YxL3N1YnNjcmlwdGlvbi9jcmVhdGUnLCB7XG4gICAgICAgIG1ldGhvZDogJ1BPU1QnLFxuICAgICAgICBoZWFkZXJzOiB7ICdDb250ZW50LVR5cGUnOiAnYXBwbGljYXRpb24vanNvbicgfSxcbiAgICAgICAgYm9keTogSlNPTi5zdHJpbmdpZnkoe1xuICAgICAgICAgIHVzZXJJZCxcbiAgICAgICAgICBwbGFuSWQ6IHNlbGVjdGVkUGxhbi5pZCxcbiAgICAgICAgICBiaWxsaW5nQ3ljbGUsXG4gICAgICAgIH0pLFxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IHN1YnNjcmlwdGlvbiA9IChhd2FpdCBzdWJzY3JpcHRpb25SZXNwb25zZS5qc29uKCkpIGFzIHtcbiAgICAgICAgaWQ6IHN0cmluZztcbiAgICAgIH07XG5cbiAgICAgIC8vIENyZWF0ZSBwYXltZW50IGludGVudFxuICAgICAgY29uc3QgYW1vdW50ID1cbiAgICAgICAgYmlsbGluZ0N5Y2xlID09PSAnTU9OVEhMWSdcbiAgICAgICAgICA/IHNlbGVjdGVkUGxhbi5wcmljZU1vbnRobHlcbiAgICAgICAgICA6IHNlbGVjdGVkUGxhbi5wcmljZVllYXJseTtcblxuICAgICAgaWYgKGFtb3VudCA+IDApIHtcbiAgICAgICAgY29uc3QgcGF5bWVudFJlc3BvbnNlID0gYXdhaXQgZmV0Y2goJy9hcGkvdjEvc3Vic2NyaXB0aW9uL3BheW1lbnQnLCB7XG4gICAgICAgICAgbWV0aG9kOiAnUE9TVCcsXG4gICAgICAgICAgaGVhZGVyczogeyAnQ29udGVudC1UeXBlJzogJ2FwcGxpY2F0aW9uL2pzb24nIH0sXG4gICAgICAgICAgYm9keTogSlNPTi5zdHJpbmdpZnkoe1xuICAgICAgICAgICAgc3Vic2NyaXB0aW9uSWQ6IHN1YnNjcmlwdGlvbi5pZCxcbiAgICAgICAgICAgIGFtb3VudCxcbiAgICAgICAgICB9KSxcbiAgICAgICAgfSk7XG5cbiAgICAgICAgY29uc3QgcGF5bWVudCA9IChhd2FpdCBwYXltZW50UmVzcG9uc2UuanNvbigpKSBhcyB7XG4gICAgICAgICAgY2xpZW50X3NlY3JldDogc3RyaW5nO1xuICAgICAgICB9O1xuXG4gICAgICAgIC8vIFJlZGlyZWN0IHRvIFN0cmlwZSBDaGVja291dCB3aXRoIGFjdHVhbCBjbGllbnQgc2VjcmV0XG4gICAgICAgIHdpbmRvdy5sb2NhdGlvbi5ocmVmID0gYC9jaGVja291dD9jbGllbnRfc2VjcmV0PSR7cGF5bWVudC5jbGllbnRfc2VjcmV0fWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBvblN1Y2Nlc3MoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignU3Vic2NyaXB0aW9uIGVycm9yOicsIGVycm9yKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgc2V0TG9hZGluZyhmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIHJldHVybiAoXG4gICAgPGRpdiBjbGFzc05hbWU9XCJzdWJzY3JpcHRpb24tZm9ybVwiPlxuICAgICAgPGgyPkNob29zZSBZb3VyIFBsYW48L2gyPlxuXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cImJpbGxpbmctdG9nZ2xlXCI+XG4gICAgICAgIDxidXR0b25cbiAgICAgICAgICBjbGFzc05hbWU9e2JpbGxpbmdDeWNsZSA9PT0gJ01PTlRITFknID8gJ2FjdGl2ZScgOiAnJ31cbiAgICAgICAgICBvbkNsaWNrPXsoKSA9PiBzZXRCaWxsaW5nQ3ljbGUoJ01PTlRITFknKX1cbiAgICAgICAgPlxuICAgICAgICAgIE1vbnRobHlcbiAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDxidXR0b25cbiAgICAgICAgICBjbGFzc05hbWU9e2JpbGxpbmdDeWNsZSA9PT0gJ1lFQVJMWScgPyAnYWN0aXZlJyA6ICcnfVxuICAgICAgICAgIG9uQ2xpY2s9eygpID0+IHNldEJpbGxpbmdDeWNsZSgnWUVBUkxZJyl9XG4gICAgICAgID5cbiAgICAgICAgICBZZWFybHkgKFNhdmUgMjAlKVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cInBsYW5zLWdyaWRcIj5cbiAgICAgICAge3BsYW5zLm1hcCgocGxhbikgPT4gKFxuICAgICAgICAgIDxkaXZcbiAgICAgICAgICAgIGtleT17cGxhbi5pZH1cbiAgICAgICAgICAgIGNsYXNzTmFtZT17YHBsYW4tY2FyZCAke3NlbGVjdGVkUGxhbj8uaWQgPT09IHBsYW4uaWQgPyAnc2VsZWN0ZWQnIDogJyd9YH1cbiAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IHNldFNlbGVjdGVkUGxhbihwbGFuKX1cbiAgICAgICAgICA+XG4gICAgICAgICAgICA8aDM+e3BsYW4ubmFtZX08L2gzPlxuICAgICAgICAgICAgPHA+e3BsYW4uZGVzY3JpcHRpb259PC9wPlxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJwcmljZVwiPlxuICAgICAgICAgICAgICAkXG4gICAgICAgICAgICAgIHtiaWxsaW5nQ3ljbGUgPT09ICdNT05USExZJ1xuICAgICAgICAgICAgICAgID8gcGxhbi5wcmljZU1vbnRobHlcbiAgICAgICAgICAgICAgICA6IHBsYW4ucHJpY2VZZWFybHl9XG4gICAgICAgICAgICAgIDxzcGFuPi97YmlsbGluZ0N5Y2xlID09PSAnTU9OVEhMWScgPyAnbW9udGgnIDogJ3llYXInfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHVsIGNsYXNzTmFtZT1cImZlYXR1cmVzXCI+XG4gICAgICAgICAgICAgIHtPYmplY3QuZW50cmllcyhwbGFuLmZlYXR1cmVzKS5tYXAoXG4gICAgICAgICAgICAgICAgKFtrZXksIHZhbHVlXTogW3N0cmluZywgbnVtYmVyIHwgc3RyaW5nXSkgPT4gKFxuICAgICAgICAgICAgICAgICAgPGxpIGtleT17a2V5fT5cbiAgICAgICAgICAgICAgICAgICAge2tleX06IHt2YWx1ZSA9PT0gLTEgPyAnVW5saW1pdGVkJyA6IFN0cmluZyh2YWx1ZSl9XG4gICAgICAgICAgICAgICAgICA8L2xpPlxuICAgICAgICAgICAgICAgICksXG4gICAgICAgICAgICAgICl9XG4gICAgICAgICAgICA8L3VsPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICApKX1cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8YnV0dG9uXG4gICAgICAgIG9uQ2xpY2s9eygpID0+IHZvaWQgaGFuZGxlU3Vic2NyaWJlKCl9XG4gICAgICAgIGRpc2FibGVkPXshc2VsZWN0ZWRQbGFuIHx8IGxvYWRpbmd9XG4gICAgICAgIGNsYXNzTmFtZT1cInN1YnNjcmliZS1idG5cIlxuICAgICAgPlxuICAgICAgICB7bG9hZGluZyA/ICdQcm9jZXNzaW5nLi4uJyA6ICdTdWJzY3JpYmUgTm93J31cbiAgICAgIDwvYnV0dG9uPlxuICAgIDwvZGl2PlxuICApO1xufTtcbiIsImltcG9ydCBSZWFjdCwgeyB1c2VTdGF0ZSwgdXNlRWZmZWN0IH0gZnJvbSAncmVhY3QnO1xuaW1wb3J0IHsgU3Vic2NyaXB0aW9uRm9ybSB9IGZyb20gJy4uL2NvbXBvbmVudHMvU3Vic2NyaXB0aW9uRm9ybS5qcyc7XG5cbmludGVyZmFjZSBQbGFuIHtcbiAgaWQ6IHN0cmluZztcbiAgY29kZTogc3RyaW5nO1xuICBuYW1lOiBzdHJpbmc7XG4gIGRlc2NyaXB0aW9uOiBzdHJpbmc7XG4gIHByaWNlTW9udGhseTogbnVtYmVyO1xuICBwcmljZVllYXJseTogbnVtYmVyO1xuICBmZWF0dXJlczogUmVjb3JkPHN0cmluZywgbnVtYmVyIHwgc3RyaW5nPjtcbn1cblxuY29uc3QgU3Vic2NyaXB0aW9uUGFnZTogUmVhY3QuRkMgPSAoKSA9PiB7XG4gIGNvbnN0IFtwbGFucywgc2V0UGxhbnNdID0gdXNlU3RhdGU8UGxhbltdPihbXSk7XG4gIGNvbnN0IFtsb2FkaW5nLCBzZXRMb2FkaW5nXSA9IHVzZVN0YXRlKHRydWUpO1xuXG4gIHVzZUVmZmVjdCgoKSA9PiB7XG4gICAgdm9pZCBmZXRjaFBsYW5zKCk7XG4gIH0sIFtdKTtcblxuICBjb25zdCBmZXRjaFBsYW5zID0gYXN5bmMgKCkgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXNwb25zZSA9IGF3YWl0IGZldGNoKCcvYXBpL3YxL3BsYW5zJyk7XG4gICAgICBjb25zdCBkYXRhID0gKGF3YWl0IHJlc3BvbnNlLmpzb24oKSkgYXMgUGxhbltdO1xuICAgICAgc2V0UGxhbnMoZGF0YSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0Vycm9yIGZldGNoaW5nIHBsYW5zOicsIGVycm9yKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgc2V0TG9hZGluZyhmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGhhbmRsZVN1Y2Nlc3MgPSAoKSA9PiB7XG4gICAgYWxlcnQoJ1N1YnNjcmlwdGlvbiBjcmVhdGVkIHN1Y2Nlc3NmdWxseSEnKTtcbiAgfTtcblxuICBpZiAobG9hZGluZykge1xuICAgIHJldHVybiA8ZGl2PkxvYWRpbmcgcGxhbnMuLi48L2Rpdj47XG4gIH1cblxuICByZXR1cm4gKFxuICAgIDw+XG4gICAgICA8c3R5bGU+e2BcbiAgICAgICAgLnN1YnNjcmlwdGlvbi1mb3JtIHsgbWF4LXdpZHRoOiAxMjAwcHg7IG1hcmdpbjogMCBhdXRvOyBwYWRkaW5nOiAyMHB4OyB9XG4gICAgICAgIC5iaWxsaW5nLXRvZ2dsZSB7IGRpc3BsYXk6IGZsZXg7IGdhcDogMTBweDsgbWFyZ2luLWJvdHRvbTogMzBweDsganVzdGlmeS1jb250ZW50OiBjZW50ZXI7IH1cbiAgICAgICAgLmJpbGxpbmctdG9nZ2xlIGJ1dHRvbiB7IHBhZGRpbmc6IDEwcHggMjBweDsgYm9yZGVyOiAycHggc29saWQgI2RkZDsgYmFja2dyb3VuZDogd2hpdGU7IGN1cnNvcjogcG9pbnRlcjsgYm9yZGVyLXJhZGl1czogNXB4OyB9XG4gICAgICAgIC5iaWxsaW5nLXRvZ2dsZSBidXR0b24uYWN0aXZlIHsgYmFja2dyb3VuZDogIzAwN2JmZjsgY29sb3I6IHdoaXRlOyBib3JkZXItY29sb3I6ICMwMDdiZmY7IH1cbiAgICAgICAgLnBsYW5zLWdyaWQgeyBkaXNwbGF5OiBncmlkOyBncmlkLXRlbXBsYXRlLWNvbHVtbnM6IHJlcGVhdChhdXRvLWZpdCwgbWlubWF4KDMwMHB4LCAxZnIpKTsgZ2FwOiAyMHB4OyBtYXJnaW4tYm90dG9tOiAzMHB4OyB9XG4gICAgICAgIC5wbGFuLWNhcmQgeyBib3JkZXI6IDJweCBzb2xpZCAjZGRkOyBib3JkZXItcmFkaXVzOiAxMHB4OyBwYWRkaW5nOiAyMHB4OyBjdXJzb3I6IHBvaW50ZXI7IHRyYW5zaXRpb246IGFsbCAwLjNzIGVhc2U7IH1cbiAgICAgICAgLnBsYW4tY2FyZDpob3ZlciB7IGJvcmRlci1jb2xvcjogIzAwN2JmZjsgYm94LXNoYWRvdzogMCA0cHggMTJweCByZ2JhKDAsMTIzLDI1NSwwLjE1KTsgfVxuICAgICAgICAucGxhbi1jYXJkLnNlbGVjdGVkIHsgYm9yZGVyLWNvbG9yOiAjMDA3YmZmOyBiYWNrZ3JvdW5kOiAjZjhmOWZmOyB9XG4gICAgICAgIC5wbGFuLWNhcmQgaDMgeyBtYXJnaW46IDAgMCAxMHB4IDA7IGNvbG9yOiAjMzMzOyB9XG4gICAgICAgIC5wbGFuLWNhcmQgcCB7IGNvbG9yOiAjNjY2OyBtYXJnaW4tYm90dG9tOiAxNXB4OyB9XG4gICAgICAgIC5wcmljZSB7IGZvbnQtc2l6ZTogMjRweDsgZm9udC13ZWlnaHQ6IGJvbGQ7IGNvbG9yOiAjMDA3YmZmOyBtYXJnaW4tYm90dG9tOiAxNXB4OyB9XG4gICAgICAgIC5wcmljZSBzcGFuIHsgZm9udC1zaXplOiAxNHB4OyBjb2xvcjogIzY2NjsgfVxuICAgICAgICAuZmVhdHVyZXMgeyBsaXN0LXN0eWxlOiBub25lOyBwYWRkaW5nOiAwOyBtYXJnaW46IDA7IH1cbiAgICAgICAgLmZlYXR1cmVzIGxpIHsgcGFkZGluZzogNXB4IDA7IGJvcmRlci1ib3R0b206IDFweCBzb2xpZCAjZWVlOyB9XG4gICAgICAgIC5zdWJzY3JpYmUtYnRuIHsgZGlzcGxheTogYmxvY2s7IHdpZHRoOiAyMDBweDsgbWFyZ2luOiAwIGF1dG87IHBhZGRpbmc6IDE1cHggMzBweDsgYmFja2dyb3VuZDogIzAwN2JmZjsgY29sb3I6IHdoaXRlOyBib3JkZXI6IG5vbmU7IGJvcmRlci1yYWRpdXM6IDVweDsgZm9udC1zaXplOiAxNnB4OyBjdXJzb3I6IHBvaW50ZXI7IH1cbiAgICAgICAgLnN1YnNjcmliZS1idG46ZGlzYWJsZWQgeyBiYWNrZ3JvdW5kOiAjY2NjOyBjdXJzb3I6IG5vdC1hbGxvd2VkOyB9XG4gICAgICAgIC5zdWJzY3JpYmUtYnRuOmhvdmVyOm5vdCg6ZGlzYWJsZWQpIHsgYmFja2dyb3VuZDogIzAwNTZiMzsgfVxuICAgICAgYH08L3N0eWxlPlxuICAgICAgPGRpdiBzdHlsZT17eyBwYWRkaW5nOiAnMjBweCcgfX0+XG4gICAgICAgIDxoMT5TdWJzY3JpcHRpb24gUGxhbnM8L2gxPlxuICAgICAgICA8U3Vic2NyaXB0aW9uRm9ybVxuICAgICAgICAgIHBsYW5zPXtwbGFuc31cbiAgICAgICAgICB1c2VySWQ9XCIyMDU3MzVhYS0yYmJjLTQ1MmQtYTg1Ni03MDc2ZmYxMDJhY2VcIlxuICAgICAgICAgIG9uU3VjY2Vzcz17aGFuZGxlU3VjY2Vzc31cbiAgICAgICAgLz5cbiAgICAgIDwvZGl2PlxuICAgIDwvPlxuICApO1xufTtcblxuZXhwb3J0IGRlZmF1bHQgU3Vic2NyaXB0aW9uUGFnZTtcbiIsImltcG9ydCBSZWFjdCBmcm9tICdyZWFjdCc7XG5pbXBvcnQgeyBOYXZpZ2F0aW9uIH0gZnJvbSAnQGFkbWluanMvZGVzaWduLXN5c3RlbSc7XG5pbXBvcnQgeyBSZXNvdXJjZUpTT04sIHVzZU5hdmlnYXRpb25SZXNvdXJjZXMgfSBmcm9tICdhZG1pbmpzJztcblxuY29uc3QgU2lkZWJhclJlc291cmNlU2VjdGlvbjogUmVhY3QuRkM8eyByZXNvdXJjZXM6IFJlc291cmNlSlNPTltdIH0+ID0gKHtcbiAgcmVzb3VyY2VzLFxufSkgPT4ge1xuICBjb25zdCBlbGVtZW50cyA9IHVzZU5hdmlnYXRpb25SZXNvdXJjZXMocmVzb3VyY2VzKTtcbiAgcmV0dXJuIDxOYXZpZ2F0aW9uIGVsZW1lbnRzPXtlbGVtZW50c30gLz47XG59O1xuXG5leHBvcnQgZGVmYXVsdCBTaWRlYmFyUmVzb3VyY2VTZWN0aW9uO1xuIiwiaW1wb3J0IHsgdXNlQ3VycmVudEFkbWluLCB1c2VUcmFuc2xhdGlvbiB9IGZyb20gJ2FkbWluanMnO1xuaW1wb3J0IHsgQXZhdGFyLCBCb3gsIEJ1dHRvbiwgSWNvbiwgVGV4dCB9IGZyb20gJ0BhZG1pbmpzL2Rlc2lnbi1zeXN0ZW0nO1xuaW1wb3J0IFJlYWN0LCB7IHVzZUVmZmVjdCwgdXNlUmVmLCB1c2VTdGF0ZSB9IGZyb20gJ3JlYWN0JztcbmltcG9ydCB7IHVzZVNlbGVjdG9yIH0gZnJvbSAncmVhY3QtcmVkdXgnO1xuaW1wb3J0IHR5cGUgeyBDdXJyZW50QWRtaW4gfSBmcm9tICdhZG1pbmpzJztcblxudHlwZSBQYXRoc1N0YXRlID0ge1xuICBsb2dvdXRQYXRoOiBzdHJpbmc7XG4gIHJvb3RQYXRoOiBzdHJpbmc7XG59O1xuXG5jb25zdCBTaWRlYmFyRm9vdGVyOiBSZWFjdC5GQyA9ICgpID0+IHtcbiAgY29uc3QgW2lzTWVudU9wZW4sIHNldElzTWVudU9wZW5dID0gdXNlU3RhdGUoZmFsc2UpO1xuICBjb25zdCBtZW51UmVmID0gdXNlUmVmPEhUTUxEaXZFbGVtZW50IHwgbnVsbD4obnVsbCk7XG4gIGNvbnN0IFtyYXdDdXJyZW50QWRtaW5dID0gdXNlQ3VycmVudEFkbWluKCk7XG4gIGNvbnN0IGZhbGxiYWNrUGF0aHM6IFBhdGhzU3RhdGUgPSB7XG4gICAgbG9nb3V0UGF0aDogJy9hZG1pbi9sb2dvdXQnLFxuICAgIHJvb3RQYXRoOiAnL2FkbWluJyxcbiAgfTtcbiAgY29uc3QgcGF0aHMgPVxuICAgIHVzZVNlbGVjdG9yKChzdGF0ZTogeyBwYXRocz86IFBhdGhzU3RhdGUgfSkgPT4gc3RhdGUucGF0aHMpID8/XG4gICAgZmFsbGJhY2tQYXRocztcbiAgY29uc3QgeyB0cmFuc2xhdGVCdXR0b24gfSA9IHVzZVRyYW5zbGF0aW9uKCk7XG5cbiAgY29uc3QgY3VycmVudEFkbWluOiBDdXJyZW50QWRtaW4gPSByYXdDdXJyZW50QWRtaW4gPz8ge1xuICAgIGVtYWlsOiAnYWRtaW5AZXhhbXBsZS5jb20nLFxuICAgIG5hbWU6ICdBZG1pbmlzdHJhdG9yJyxcbiAgfTtcbiAgY29uc3QgY3VzdG9tTmFtZSA9XG4gICAgdHlwZW9mIGN1cnJlbnRBZG1pbi5uYW1lID09PSAnc3RyaW5nJyA/IGN1cnJlbnRBZG1pbi5uYW1lIDogdW5kZWZpbmVkO1xuICBjb25zdCBkaXNwbGF5TmFtZSA9XG4gICAgY3VycmVudEFkbWluLnRpdGxlID8/XG4gICAgY3VzdG9tTmFtZSA/P1xuICAgIGN1cnJlbnRBZG1pbi5lbWFpbD8uc3BsaXQoJ0AnKVswXSA/P1xuICAgICdBZG1pbmlzdHJhdG9yJztcbiAgY29uc3QgZW1haWwgPSBjdXJyZW50QWRtaW4uZW1haWwgPz8gJyc7XG5cbiAgY29uc3QgYXZhdGFySW5pdGlhbCA9XG4gICAgKGRpc3BsYXlOYW1lICYmIGRpc3BsYXlOYW1lLmNoYXJBdCgwKS50b1VwcGVyQ2FzZSgpKSB8fCAnQSc7XG5cbiAgY29uc3QgbWVudUl0ZW1zOiBBcnJheTx7IGxhYmVsOiBzdHJpbmc7IGljb246IHN0cmluZzsgaHJlZjogc3RyaW5nIH0+ID0gW1xuICAgIHsgbGFiZWw6ICdBY2NvdW50JywgaWNvbjogJ1VzZXInLCBocmVmOiBwYXRocy5yb290UGF0aCB9LFxuICAgIHsgbGFiZWw6ICdCaWxsaW5nJywgaWNvbjogJ0NyZWRpdENhcmQnLCBocmVmOiBwYXRocy5yb290UGF0aCB9LFxuICBdO1xuXG4gIHVzZUVmZmVjdCgoKSA9PiB7XG4gICAgY29uc3QgaGFuZGxlQ2xpY2tPdXRzaWRlID0gKGV2ZW50OiBNb3VzZUV2ZW50KSA9PiB7XG4gICAgICBpZiAoXG4gICAgICAgIG1lbnVSZWYuY3VycmVudCAmJlxuICAgICAgICBldmVudC50YXJnZXQgaW5zdGFuY2VvZiBOb2RlICYmXG4gICAgICAgICFtZW51UmVmLmN1cnJlbnQuY29udGFpbnMoZXZlbnQudGFyZ2V0KVxuICAgICAgKSB7XG4gICAgICAgIHNldElzTWVudU9wZW4oZmFsc2UpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdtb3VzZWRvd24nLCBoYW5kbGVDbGlja091dHNpZGUpO1xuICAgIHJldHVybiAoKSA9PiB7XG4gICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdtb3VzZWRvd24nLCBoYW5kbGVDbGlja091dHNpZGUpO1xuICAgIH07XG4gIH0sIFtdKTtcblxuICBjb25zdCBoYW5kbGVDYXJkVG9nZ2xlID0gKCkgPT4ge1xuICAgIHNldElzTWVudU9wZW4oKHByZXZpb3VzKSA9PiAhcHJldmlvdXMpO1xuICB9O1xuXG4gIGNvbnN0IGhhbmRsZUxvZ291dCA9IChsb2dvdXRFdmVudDogUmVhY3QuTW91c2VFdmVudDxIVE1MQnV0dG9uRWxlbWVudD4pID0+IHtcbiAgICBsb2dvdXRFdmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIHNldElzTWVudU9wZW4oZmFsc2UpO1xuICAgIHdpbmRvdy5sb2NhdGlvbi5ocmVmID0gcGF0aHMubG9nb3V0UGF0aDtcbiAgfTtcblxuICByZXR1cm4gKFxuICAgIDxCb3ggcHg9XCJtZFwiIHBiPVwibGdcIiBtdD1cImF1dG9cIiBkYXRhLWNzcz1cInNpZGViYXItZm9vdGVyXCIgcmVmPXttZW51UmVmfT5cbiAgICAgIHtpc01lbnVPcGVuID8gKFxuICAgICAgICA8Qm94XG4gICAgICAgICAgbWI9XCJsZ1wiXG4gICAgICAgICAgYmc9XCIjZWRlZGVkXCJcbiAgICAgICAgICBjb2xvcj1cIndoaXRlXCJcbiAgICAgICAgICBib3JkZXJSYWRpdXM9XCIuNXJlbVwiXG4gICAgICAgICAgYm94U2hhZG93PVwiY2FyZEhvdmVyXCJcbiAgICAgICAgICBwPVwibGdcIlxuICAgICAgICA+XG4gICAgICAgICAgPEJveCBkaXNwbGF5PVwiZmxleFwiIGFsaWduSXRlbXM9XCJjZW50ZXJcIiBtYj1cImxnXCI+XG4gICAgICAgICAgICA8QXZhdGFyXG4gICAgICAgICAgICAgIHNyYz17Y3VycmVudEFkbWluLmF2YXRhclVybH1cbiAgICAgICAgICAgICAgYWx0PXtkaXNwbGF5TmFtZX1cbiAgICAgICAgICAgICAgc2l6ZT1cImxnXCJcbiAgICAgICAgICAgICAgbXI9XCJtZFwiXG4gICAgICAgICAgICA+XG4gICAgICAgICAgICAgIHthdmF0YXJJbml0aWFsfVxuICAgICAgICAgICAgPC9BdmF0YXI+XG4gICAgICAgICAgICA8Qm94PlxuICAgICAgICAgICAgICA8VGV4dCBjb2xvcj1cImJsYWNrXCIgZm9udFdlaWdodD1cImJvbGRcIj5cbiAgICAgICAgICAgICAgICB7ZGlzcGxheU5hbWV9XG4gICAgICAgICAgICAgIDwvVGV4dD5cbiAgICAgICAgICAgICAge2VtYWlsID8gKFxuICAgICAgICAgICAgICAgIDxUZXh0IGNvbG9yPVwiIzRhNGE0YVwiIGZvbnRTaXplPVwic21cIj5cbiAgICAgICAgICAgICAgICAgIHtlbWFpbH1cbiAgICAgICAgICAgICAgICA8L1RleHQ+XG4gICAgICAgICAgICAgICkgOiBudWxsfVxuICAgICAgICAgICAgPC9Cb3g+XG4gICAgICAgICAgPC9Cb3g+XG5cbiAgICAgICAgICA8Qm94IGRpc3BsYXk9XCJmbGV4XCIgZmxleERpcmVjdGlvbj1cImNvbHVtblwiPlxuICAgICAgICAgICAge21lbnVJdGVtcy5tYXAoKGl0ZW0pID0+IChcbiAgICAgICAgICAgICAgPEJ1dHRvblxuICAgICAgICAgICAgICAgIGtleT17aXRlbS5sYWJlbH1cbiAgICAgICAgICAgICAgICB2YXJpYW50PVwidGV4dFwiXG4gICAgICAgICAgICAgICAgY29sb3I9XCJncmV5NDBcIlxuICAgICAgICAgICAgICAgIGp1c3RpZnlDb250ZW50PVwiZmxleC1zdGFydFwiXG4gICAgICAgICAgICAgICAgd2lkdGg9XCIxMDAlXCJcbiAgICAgICAgICAgICAgICBweT1cInNtXCJcbiAgICAgICAgICAgICAgICBweD1cImxnXCJcbiAgICAgICAgICAgICAgICB0ZXh0QWxpZ249XCJsZWZ0XCJcbiAgICAgICAgICAgICAgICBvbkNsaWNrPXsoY2xpY2tFdmVudDogUmVhY3QuTW91c2VFdmVudDxIVE1MQnV0dG9uRWxlbWVudD4pID0+IHtcbiAgICAgICAgICAgICAgICAgIGNsaWNrRXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICAgICAgICAgIHNldElzTWVudU9wZW4oZmFsc2UpO1xuICAgICAgICAgICAgICAgICAgd2luZG93LmxvY2F0aW9uLmhyZWYgPSBpdGVtLmhyZWY7XG4gICAgICAgICAgICAgICAgfX1cbiAgICAgICAgICAgICAgICBzdHlsZT17eyBib3JkZXJSYWRpdXM6ICcxMnB4JyB9fVxuICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgPEljb24gaWNvbj17aXRlbS5pY29ufSBtcj1cImxnXCIgLz5cbiAgICAgICAgICAgICAgICB7aXRlbS5sYWJlbH1cbiAgICAgICAgICAgICAgPC9CdXR0b24+XG4gICAgICAgICAgICApKX1cblxuICAgICAgICAgICAgPEJ1dHRvblxuICAgICAgICAgICAgICB2YXJpYW50PVwidGV4dFwiXG4gICAgICAgICAgICAgIGNvbG9yPVwiZ3JleTQwXCJcbiAgICAgICAgICAgICAganVzdGlmeUNvbnRlbnQ9XCJmbGV4LXN0YXJ0XCJcbiAgICAgICAgICAgICAgd2lkdGg9XCIxMDAlXCJcbiAgICAgICAgICAgICAgcHk9XCJzbVwiXG4gICAgICAgICAgICAgIHB4PVwibGdcIlxuICAgICAgICAgICAgICBtdD1cIm1kXCJcbiAgICAgICAgICAgICAgdGV4dEFsaWduPVwibGVmdFwiXG4gICAgICAgICAgICAgIG9uQ2xpY2s9e2hhbmRsZUxvZ291dH1cbiAgICAgICAgICAgICAgc3R5bGU9e3sgYm9yZGVyUmFkaXVzOiAnMTJweCcgfX1cbiAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgPEljb24gaWNvbj1cIkxvZ091dFwiIG1yPVwibGdcIiAvPlxuICAgICAgICAgICAgICB7dHJhbnNsYXRlQnV0dG9uKCdsb2dvdXQnKX1cbiAgICAgICAgICAgIDwvQnV0dG9uPlxuICAgICAgICAgIDwvQm94PlxuICAgICAgICA8L0JveD5cbiAgICAgICkgOiBudWxsfVxuXG4gICAgICA8Qm94XG4gICAgICAgIGRpc3BsYXk9XCJmbGV4XCJcbiAgICAgICAgYWxpZ25JdGVtcz1cImNlbnRlclwiXG4gICAgICAgIGp1c3RpZnlDb250ZW50PVwic3BhY2UtYmV0d2VlblwiXG4gICAgICAgIHB4PVwibGdcIlxuICAgICAgICBweT1cIm1kXCJcbiAgICAgICAgYmc9XCIjZWRlZGVkXCJcbiAgICAgICAgY29sb3I9XCJ3aGl0ZVwiXG4gICAgICAgIGJvcmRlclJhZGl1cz1cIi41cmVtXCJcbiAgICAgICAgYm94U2hhZG93PVwiY2FyZFwiXG4gICAgICAgIHdpZHRoPVwiMTAwJVwiXG4gICAgICAgIHN0eWxlPXt7IGN1cnNvcjogJ3BvaW50ZXInIH19XG4gICAgICAgIG9uQ2xpY2s9e2hhbmRsZUNhcmRUb2dnbGV9XG4gICAgICA+XG4gICAgICAgIDxCb3ggZGlzcGxheT1cImZsZXhcIiBhbGlnbkl0ZW1zPVwiY2VudGVyXCI+XG4gICAgICAgICAgPEF2YXRhclxuICAgICAgICAgICAgc3JjPXtjdXJyZW50QWRtaW4uYXZhdGFyVXJsfVxuICAgICAgICAgICAgYWx0PXtkaXNwbGF5TmFtZX1cbiAgICAgICAgICAgIHNpemU9XCJsZ1wiXG4gICAgICAgICAgICBtcj1cIm1kXCJcbiAgICAgICAgICA+XG4gICAgICAgICAgICB7YXZhdGFySW5pdGlhbH1cbiAgICAgICAgICA8L0F2YXRhcj5cbiAgICAgICAgICA8Qm94PlxuICAgICAgICAgICAgPFRleHQgY29sb3I9XCJibGFja1wiIGZvbnRXZWlnaHQ9XCJib2xkXCI+XG4gICAgICAgICAgICAgIHtkaXNwbGF5TmFtZX1cbiAgICAgICAgICAgIDwvVGV4dD5cbiAgICAgICAgICAgIHtlbWFpbCA/IChcbiAgICAgICAgICAgICAgPFRleHQgY29sb3I9XCIjNGE0YTRhXCIgZm9udFNpemU9XCJzbVwiPlxuICAgICAgICAgICAgICAgIHtlbWFpbH1cbiAgICAgICAgICAgICAgPC9UZXh0PlxuICAgICAgICAgICAgKSA6IG51bGx9XG4gICAgICAgICAgPC9Cb3g+XG4gICAgICAgIDwvQm94PlxuICAgICAgICA8SWNvbiBpY29uPXtpc01lbnVPcGVuID8gJ0NoZXZyb25VcCcgOiAnQ2hldnJvbkRvd24nfSBjb2xvcj1cImdyZXk0MFwiIC8+XG4gICAgICA8L0JveD5cbiAgICA8L0JveD5cbiAgKTtcbn07XG5cbmV4cG9ydCBkZWZhdWx0IFNpZGViYXJGb290ZXI7XG4iLCJpbXBvcnQgUmVhY3QsIHsgdXNlQ2FsbGJhY2ssIHVzZU1lbW8sIHVzZVN0YXRlLCB1c2VFZmZlY3QgfSBmcm9tICdyZWFjdCc7XG5pbXBvcnQgeyBCb3gsIEJ1dHRvbiwgSWNvbiwgVGV4dCwgY3NzQ2xhc3MgfSBmcm9tICdAYWRtaW5qcy9kZXNpZ24tc3lzdGVtJztcblxudHlwZSBUaGVtZVN0YXRlID0ge1xuICBpZDogc3RyaW5nO1xuICBuYW1lOiBzdHJpbmc7XG4gIGF2YWlsYWJsZVRoZW1lcz86IFRoZW1lU3RhdGVbXTtcbiAgW2tleTogc3RyaW5nXTogdW5rbm93bjtcbn07XG5cbnR5cGUgQWRtaW5TZXNzaW9uU3RhdGUgPSB7XG4gIGVtYWlsPzogc3RyaW5nO1xuICBba2V5OiBzdHJpbmddOiB1bmtub3duO1xufTtcblxudHlwZSBQYXRoc1N0YXRlID0ge1xuICBsb2dvdXRQYXRoPzogc3RyaW5nO1xuICBba2V5OiBzdHJpbmddOiB1bmtub3duO1xufTtcblxudHlwZSBCcmFuZGluZ1N0YXRlID0ge1xuICBjb21wYW55TmFtZT86IHN0cmluZztcbiAgW2tleTogc3RyaW5nXTogdW5rbm93bjtcbn07XG5cbnR5cGUgVmVyc2lvbnNTdGF0ZSA9IHtcbiAgYWRtaW4/OiBzdHJpbmc7XG4gIGFwcD86IHN0cmluZztcbiAgW2tleTogc3RyaW5nXTogdW5rbm93bjtcbn07XG5cbnR5cGUgVGhlbWVUb2tlbnMgPSB7XG4gIHNpemVzPzogeyBuYXZiYXJIZWlnaHQ/OiBzdHJpbmcgfTtcbiAgYm9yZGVycz86IHsgZGVmYXVsdD86IHN0cmluZyB9O1xuICBjb2xvcnM/OiB7IGNvbnRhaW5lcj86IHN0cmluZyB9O1xuICBba2V5OiBzdHJpbmddOiB1bmtub3duO1xufTtcblxudHlwZSBTdGF0ZVNuYXBzaG90ID0ge1xuICB0aGVtZT86IFRoZW1lU3RhdGUgfCBudWxsO1xuICBzZXNzaW9uPzogQWRtaW5TZXNzaW9uU3RhdGUgfCBudWxsO1xuICBwYXRocz86IFBhdGhzU3RhdGU7XG4gIGJyYW5kaW5nPzogQnJhbmRpbmdTdGF0ZTtcbiAgdmVyc2lvbnM/OiBWZXJzaW9uc1N0YXRlO1xuICBba2V5OiBzdHJpbmddOiB1bmtub3duO1xufTtcblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBSRURVWF9TVEFURT86IFN0YXRlU25hcHNob3Q7XG4gICAgVEhFTUU/OiBUaGVtZVRva2VucztcbiAgfVxufVxuXG50eXBlIFByb3BzID0ge1xuICB0b2dnbGVTaWRlYmFyOiAoKSA9PiB2b2lkO1xufTtcblxuY29uc3QgTkFWQkFSX0ZBTExCQUNLX1NUWUxFOiBSZWFkb25seTxSZWFjdC5DU1NQcm9wZXJ0aWVzPiA9IE9iamVjdC5mcmVlemUoe1xuICBoZWlnaHQ6ICc2NHB4JyxcbiAgYm9yZGVyQm90dG9tOiAnMXB4IHNvbGlkIHRyYW5zcGFyZW50JyxcbiAgYmFja2dyb3VuZENvbG9yOiAnI2ZmZmZmZicsXG4gIGRpc3BsYXk6ICdmbGV4JyxcbiAgYWxpZ25JdGVtczogJ2NlbnRlcicsXG59IHNhdGlzZmllcyBSZWFjdC5DU1NQcm9wZXJ0aWVzKTtcblxuY29uc3QgZ2V0TmF2QmFyU3R5bGUgPSAoKTogUmVhY3QuQ1NTUHJvcGVydGllcyA9PiB7XG4gIGlmICh0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJykge1xuICAgIHJldHVybiB7IC4uLk5BVkJBUl9GQUxMQkFDS19TVFlMRSB9O1xuICB9XG4gIGNvbnN0IHRoZW1lID0gd2luZG93LlRIRU1FO1xuXG4gIHJldHVybiB7XG4gICAgaGVpZ2h0OiB0aGVtZT8uc2l6ZXM/Lm5hdmJhckhlaWdodCA/PyBOQVZCQVJfRkFMTEJBQ0tfU1RZTEUuaGVpZ2h0LFxuICAgIGJvcmRlckJvdHRvbTogdGhlbWU/LmJvcmRlcnM/LmRlZmF1bHQgPz8gTkFWQkFSX0ZBTExCQUNLX1NUWUxFLmJvcmRlckJvdHRvbSxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6XG4gICAgICB0aGVtZT8uY29sb3JzPy5jb250YWluZXIgPz8gTkFWQkFSX0ZBTExCQUNLX1NUWUxFLmJhY2tncm91bmRDb2xvcixcbiAgICBkaXNwbGF5OiBOQVZCQVJfRkFMTEJBQ0tfU1RZTEUuZGlzcGxheSxcbiAgICBhbGlnbkl0ZW1zOiBOQVZCQVJfRkFMTEJBQ0tfU1RZTEUuYWxpZ25JdGVtcyxcbiAgfTtcbn07XG5cbmNvbnN0IHJlYWRTbmFwc2hvdCA9ICgpOiBTdGF0ZVNuYXBzaG90ID0+IHtcbiAgaWYgKHR5cGVvZiB3aW5kb3cgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgcmV0dXJuIHt9O1xuICB9XG4gIGNvbnN0IGZhbGxiYWNrOiBTdGF0ZVNuYXBzaG90ID0ge307XG4gIHJldHVybiB3aW5kb3cuUkVEVVhfU1RBVEUgPz8gZmFsbGJhY2s7XG59O1xuXG5jb25zdCBUb3BCYXI6IFJlYWN0LkZDPFByb3BzPiA9ICh7IHRvZ2dsZVNpZGViYXIgfSkgPT4ge1xuICBjb25zdCBzbmFwc2hvdCA9IHVzZU1lbW88U3RhdGVTbmFwc2hvdD4oKCkgPT4gcmVhZFNuYXBzaG90KCksIFtdKTtcbiAgY29uc3QgW3RoZW1lU3RhdGUsIHNldFRoZW1lU3RhdGVdID0gdXNlU3RhdGU8VGhlbWVTdGF0ZSB8IG51bGw+KFxuICAgIHNuYXBzaG90LnRoZW1lID8/IG51bGwsXG4gICk7XG5cbiAgdXNlRWZmZWN0KCgpID0+IHtcbiAgICBjb25zdCBzYXZlZFRoZW1lID0gbG9jYWxTdG9yYWdlLmdldEl0ZW0oJ2FkbWluanMtdGhlbWUnKTtcbiAgICBpZiAoc2F2ZWRUaGVtZSAmJiB0aGVtZVN0YXRlPy5hdmFpbGFibGVUaGVtZXMpIHtcbiAgICAgIGNvbnN0IHRoZW1lID0gdGhlbWVTdGF0ZS5hdmFpbGFibGVUaGVtZXMuZmluZCgodCkgPT4gdC5pZCA9PT0gc2F2ZWRUaGVtZSk7XG4gICAgICBpZiAodGhlbWUpIHtcbiAgICAgICAgc2V0VGhlbWVTdGF0ZSh7XG4gICAgICAgICAgLi4udGhlbWUsXG4gICAgICAgICAgYXZhaWxhYmxlVGhlbWVzOiB0aGVtZVN0YXRlLmF2YWlsYWJsZVRoZW1lcyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9LCBbXSk7XG5cbiAgLy8gY29uc3Qgc2Vzc2lvbjogQWRtaW5TZXNzaW9uU3RhdGUgfCBudWxsID0gc25hcHNob3Quc2Vzc2lvbiA/PyBudWxsO1xuICAvLyBjb25zdCBwYXRoczogUGF0aHNTdGF0ZSA9IHNuYXBzaG90LnBhdGhzID8/IHt9O1xuICBjb25zdCBicmFuZGluZzogQnJhbmRpbmdTdGF0ZSA9IHNuYXBzaG90LmJyYW5kaW5nID8/IHt9O1xuICBjb25zdCB2ZXJzaW9uczogVmVyc2lvbnNTdGF0ZSA9IHNuYXBzaG90LnZlcnNpb25zID8/IHt9O1xuICBjb25zdCBuYXZCYXJTdHlsZSA9IHVzZU1lbW88UmVhY3QuQ1NTUHJvcGVydGllcz4oKCkgPT4gZ2V0TmF2QmFyU3R5bGUoKSwgW10pO1xuXG4gIGNvbnN0IGlzRGFya01vZGUgPSB0aGVtZVN0YXRlPy5pZCA9PT0gJ2RhcmsnO1xuXG4gIGNvbnN0IGhhbmRsZVRvZ2dsZSA9IHVzZUNhbGxiYWNrKCgpID0+IHtcbiAgICBjb25zdCBhdmFpbGFibGUgPSB0aGVtZVN0YXRlPy5hdmFpbGFibGVUaGVtZXMgPz8gW107XG4gICAgY29uc3QgbGlnaHRUaGVtZSA9IGF2YWlsYWJsZS5maW5kKCh0KSA9PiB0LmlkID09PSAnbGlnaHQnKTtcbiAgICBjb25zdCBkYXJrVGhlbWUgPSBhdmFpbGFibGUuZmluZCgodCkgPT4gdC5pZCA9PT0gJ2RhcmsnKTtcblxuICAgIGlmICghbGlnaHRUaGVtZSB8fCAhZGFya1RoZW1lKSByZXR1cm47XG5cbiAgICBjb25zdCBuZXh0VGhlbWUgPSBpc0RhcmtNb2RlID8gbGlnaHRUaGVtZSA6IGRhcmtUaGVtZTtcblxuICAgIC8vIFVwZGF0ZSBBZG1pbkpTIHN0YXRlIGRpcmVjdGx5XG4gICAgaWYgKHdpbmRvdy5SRURVWF9TVEFURSkge1xuICAgICAgd2luZG93LlJFRFVYX1NUQVRFLnRoZW1lID0ge1xuICAgICAgICAuLi5uZXh0VGhlbWUsXG4gICAgICAgIGF2YWlsYWJsZVRoZW1lczogYXZhaWxhYmxlLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBsb2NhbFN0b3JhZ2Uuc2V0SXRlbSgnYWRtaW5qcy10aGVtZScsIG5leHRUaGVtZS5pZCk7XG4gICAgc2V0VGhlbWVTdGF0ZSh7IC4uLm5leHRUaGVtZSwgYXZhaWxhYmxlVGhlbWVzOiBhdmFpbGFibGUgfSk7XG5cbiAgICAvLyBGb3JjZSByZWxvYWQgdG8gYXBwbHkgdGhlbWVcbiAgICB3aW5kb3cubG9jYXRpb24ucmVsb2FkKCk7XG4gIH0sIFtpc0RhcmtNb2RlLCB0aGVtZVN0YXRlXSk7XG5cbiAgLy8gY29uc3QgbG9nb3V0UGF0aCA9XG4gIC8vICAgdHlwZW9mIHBhdGhzLmxvZ291dFBhdGggPT09ICdzdHJpbmcnICYmIHBhdGhzLmxvZ291dFBhdGgubGVuZ3RoXG4gIC8vICAgICA/IHBhdGhzLmxvZ291dFBhdGhcbiAgLy8gICAgIDogdW5kZWZpbmVkO1xuXG4gIC8vIGNvbnN0IGhhbmRsZUxvZ291dCA9IHVzZUNhbGxiYWNrKCgpID0+IHtcbiAgLy8gICBpZiAobG9nb3V0UGF0aCkge1xuICAvLyAgICAgd2luZG93LmxvY2F0aW9uLmhyZWYgPSBsb2dvdXRQYXRoO1xuICAvLyAgIH1cbiAgLy8gfSwgW2xvZ291dFBhdGhdKTtcblxuICBjb25zdCBjb21wYW55TmFtZSA9XG4gICAgdHlwZW9mIGJyYW5kaW5nLmNvbXBhbnlOYW1lID09PSAnc3RyaW5nJyAmJiBicmFuZGluZy5jb21wYW55TmFtZS5sZW5ndGhcbiAgICAgID8gYnJhbmRpbmcuY29tcGFueU5hbWVcbiAgICAgIDogbnVsbDtcbiAgY29uc3QgYWRtaW5WZXJzaW9uID1cbiAgICB0eXBlb2YgdmVyc2lvbnMuYWRtaW4gPT09ICdzdHJpbmcnICYmIHZlcnNpb25zLmFkbWluLmxlbmd0aFxuICAgICAgPyB2ZXJzaW9ucy5hZG1pblxuICAgICAgOiB1bmRlZmluZWQ7XG4gIGNvbnN0IGFwcFZlcnNpb24gPVxuICAgIHR5cGVvZiB2ZXJzaW9ucy5hcHAgPT09ICdzdHJpbmcnICYmIHZlcnNpb25zLmFwcC5sZW5ndGhcbiAgICAgID8gdmVyc2lvbnMuYXBwXG4gICAgICA6IHVuZGVmaW5lZDtcbiAgLy8gY29uc3Qgc2Vzc2lvbkVtYWlsID1cbiAgLy8gICB0eXBlb2Ygc2Vzc2lvbj8uZW1haWwgPT09ICdzdHJpbmcnICYmIHNlc3Npb24uZW1haWwubGVuZ3RoXG4gIC8vICAgICA/IHNlc3Npb24uZW1haWxcbiAgLy8gICAgIDogdW5kZWZpbmVkO1xuXG4gIHJldHVybiAoXG4gICAgPEJveFxuICAgICAgZGF0YS1jc3M9XCJ0b3BiYXJcIlxuICAgICAgY2xhc3NOYW1lPXtjc3NDbGFzcygnTmF2QmFyJyl9XG4gICAgICBkaXNwbGF5PVwiZmxleFwiXG4gICAgICBhbGlnbkl0ZW1zPVwiY2VudGVyXCJcbiAgICAgIHN0eWxlPXt7IC4uLm5hdkJhclN0eWxlLCBwYWRkaW5nQm90dG9tOiAnMS4xcmVtJywgcGFkZGluZ1RvcDogJzEuMXJlbScgfX1cbiAgICA+XG4gICAgICA8Qm94XG4gICAgICAgIHB5PVwibGdcIlxuICAgICAgICBweD17WydkZWZhdWx0JywgJ2xnJ119XG4gICAgICAgIG9uQ2xpY2s9e3RvZ2dsZVNpZGViYXJ9XG4gICAgICAgIGRpc3BsYXk9e1snYmxvY2snLCAnYmxvY2snLCAnYmxvY2snLCAnYmxvY2snLCAnbm9uZSddfVxuICAgICAgICBzdHlsZT17eyBjdXJzb3I6ICdwb2ludGVyJyB9fVxuICAgICAgPlxuICAgICAgICA8SWNvbiBpY29uPVwiTWVudVwiIHNpemU9ezI0fSAvPlxuICAgICAgPC9Cb3g+XG5cbiAgICAgIDxCb3ggZmxleCBmbGV4R3Jvdz17MX0gcHg9XCJ4eGxcIj5cbiAgICAgICAge2NvbXBhbnlOYW1lID8gPFRleHQgZm9udFdlaWdodD1cImJvbGRcIj57Y29tcGFueU5hbWV9PC9UZXh0PiA6IG51bGx9XG4gICAgICAgIHsoYWRtaW5WZXJzaW9uIHx8IGFwcFZlcnNpb24pICYmIChcbiAgICAgICAgICA8VGV4dCB2YXJpYW50PVwieHNcIiBjb2xvcj1cImdyZXk2MFwiPlxuICAgICAgICAgICAge2FkbWluVmVyc2lvbiA/IGBBZG1pbiAke2FkbWluVmVyc2lvbn1gIDogJyd9XG4gICAgICAgICAgICB7YXBwVmVyc2lvbiA/IGAgwrcgQXBwICR7YXBwVmVyc2lvbn1gIDogJyd9XG4gICAgICAgICAgPC9UZXh0PlxuICAgICAgICApfVxuICAgICAgPC9Cb3g+XG5cbiAgICAgIDxCdXR0b24gc2l6ZT1cInNtXCIgdmFyaWFudD1cInRleHRcIiBtcj1cImxnXCIgb25DbGljaz17aGFuZGxlVG9nZ2xlfT5cbiAgICAgICAgPEljb24gaWNvbj17aXNEYXJrTW9kZSA/ICdTdW4nIDogJ01vb24nfSBtcj1cInNtXCIgLz5cbiAgICAgIDwvQnV0dG9uPlxuXG4gICAgICB7Lyoge3Nlc3Npb25FbWFpbCA/IChcbiAgICAgICAgPEJveCBkaXNwbGF5PVwiZmxleFwiIGFsaWduSXRlbXM9XCJjZW50ZXJcIiBtcj1cInhsXCIgZGF0YS1jc3M9XCJsb2dnZWQtaW5cIj5cbiAgICAgICAgICA8SWNvbiBpY29uPVwiVXNlclwiIG1yPVwic21cIiAvPlxuICAgICAgICAgIDxUZXh0IG1yPVwibWRcIj57c2Vzc2lvbkVtYWlsfTwvVGV4dD5cbiAgICAgICAgICB7bG9nb3V0UGF0aCA/IChcbiAgICAgICAgICAgIDxCdXR0b24gc2l6ZT1cInNtXCIgdmFyaWFudD1cInRleHRcIiBvbkNsaWNrPXtoYW5kbGVMb2dvdXR9PlxuICAgICAgICAgICAgICBMb2dvdXRcbiAgICAgICAgICAgIDwvQnV0dG9uPlxuICAgICAgICAgICkgOiBudWxsfVxuICAgICAgICA8L0JveD5cbiAgICAgICkgOiBudWxsfSAqL31cbiAgICA8L0JveD5cbiAgKTtcbn07XG5cbmV4cG9ydCBkZWZhdWx0IFRvcEJhcjtcbiIsImltcG9ydCBSZWFjdCBmcm9tICdyZWFjdCc7XG5pbXBvcnQgeyBTaG93UHJvcGVydHlQcm9wcyB9IGZyb20gJ2FkbWluanMnO1xuXG5jb25zdCBSZWxhdGlvblNob3c6IFJlYWN0LkZDPFNob3dQcm9wZXJ0eVByb3BzPiA9ICh7IHByb3BlcnR5LCByZWNvcmQgfSkgPT4ge1xuICBjb25zdCB2YWx1ZSA9IHJlY29yZC5wYXJhbXNbcHJvcGVydHkucGF0aF0gYXMgYW55W107XG5cbiAgaWYgKCF2YWx1ZSB8fCAoQXJyYXkuaXNBcnJheSh2YWx1ZSkgJiYgdmFsdWUubGVuZ3RoID09PSAwKSkge1xuICAgIHJldHVybiAoXG4gICAgICA8ZGl2IHN0eWxlPXt7IGNvbG9yOiAnIzk5OScsIGZvbnRTdHlsZTogJ2l0YWxpYycgfX0+XG4gICAgICAgIE5vIGRhdGEgYXZhaWxhYmxlXG4gICAgICA8L2Rpdj5cbiAgICApO1xuICB9XG5cbiAgLy8gSGFuZGxlIGFycmF5IG9mIG9iamVjdHMgKGxpa2UgbWVtYmVyc2hpcHMsIGdvYWxzKVxuICBpZiAoQXJyYXkuaXNBcnJheSh2YWx1ZSkpIHtcbiAgICByZXR1cm4gKFxuICAgICAgPGRpdlxuICAgICAgICBzdHlsZT17e1xuICAgICAgICAgIGJvcmRlcjogJzFweCBzb2xpZCAjZTBlMGUwJyxcbiAgICAgICAgICBib3JkZXJSYWRpdXM6ICc0cHgnLFxuICAgICAgICAgIHBhZGRpbmc6ICcxMnB4JyxcbiAgICAgICAgfX1cbiAgICAgID5cbiAgICAgICAgPGg0IHN0eWxlPXt7IG1hcmdpbjogJzAgMCAxMnB4IDAnLCBjb2xvcjogJyMzMzMnIH19PlxuICAgICAgICAgIHtwcm9wZXJ0eS5sYWJlbH0gKHt2YWx1ZS5sZW5ndGh9IGl0ZW1zKVxuICAgICAgICA8L2g0PlxuICAgICAgICA8ZGl2IHN0eWxlPXt7IG1heEhlaWdodDogJzMwMHB4Jywgb3ZlcmZsb3dZOiAnYXV0bycgfX0+XG4gICAgICAgICAge3ZhbHVlLnNsaWNlKDAsIDEwKS5tYXAoKGl0ZW0sIGluZGV4KSA9PiAoXG4gICAgICAgICAgICA8ZGl2XG4gICAgICAgICAgICAgIGtleT17aW5kZXh9XG4gICAgICAgICAgICAgIHN0eWxlPXt7XG4gICAgICAgICAgICAgICAgbWFyZ2luQm90dG9tOiAnOHB4JyxcbiAgICAgICAgICAgICAgICBwYWRkaW5nOiAnOHB4JyxcbiAgICAgICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZjhmOWZhJyxcbiAgICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6ICczcHgnLFxuICAgICAgICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgICAgIH19XG4gICAgICAgICAgICA+XG4gICAgICAgICAgICAgIHtPYmplY3QuZW50cmllcyh2YWx1ZSkubWFwKChba2V5LCB2YWxdKSA9PiAoXG4gICAgICAgICAgICAgICAgPGRpdiBrZXk9e2tleX0gc3R5bGU9e3sgbWFyZ2luQm90dG9tOiAnNHB4JyB9fT5cbiAgICAgICAgICAgICAgICAgIDxzdHJvbmc+e2tleX06PC9zdHJvbmc+XG4gICAgICAgICAgICAgICAgICB7a2V5ID09PSAnc3RhdHVzJyA/IChcbiAgICAgICAgICAgICAgICAgICAgPHNwYW5cbiAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17e1xuICAgICAgICAgICAgICAgICAgICAgICAgbWFyZ2luTGVmdDogJzhweCcsXG4gICAgICAgICAgICAgICAgICAgICAgICBwYWRkaW5nOiAnMnB4IDZweCcsXG4gICAgICAgICAgICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6ICczcHgnLFxuICAgICAgICAgICAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOlxuICAgICAgICAgICAgICAgICAgICAgICAgICB2YWwgPT09ICdBQ1RJVkUnID8gJyNkNGVkZGEnIDogJyNmOGQ3ZGEnLFxuICAgICAgICAgICAgICAgICAgICAgICAgY29sb3I6IHZhbCA9PT0gJ0FDVElWRScgPyAnIzE1NTcyNCcgOiAnIzcyMWMyNCcsXG4gICAgICAgICAgICAgICAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgICAgICAgICAgICAgIH19XG4gICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICB7U3RyaW5nKHZhbCl9XG4gICAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICkgOiAoXG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IG1hcmdpbkxlZnQ6ICc4cHgnIH19PntTdHJpbmcodmFsKX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICApKX1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICkpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAge3ZhbHVlLmxlbmd0aCA+IDEwICYmIChcbiAgICAgICAgICA8ZGl2IHN0eWxlPXt7IGNvbG9yOiAnIzY2NicsIGZvbnRTaXplOiAnMTJweCcsIG1hcmdpblRvcDogJzhweCcgfX0+XG4gICAgICAgICAgICBTaG93aW5nIGZpcnN0IDEwIG9mIHt2YWx1ZS5sZW5ndGh9IGl0ZW1zXG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICl9XG4gICAgICA8L2Rpdj5cbiAgICApO1xuICB9XG5cbiAgLy8gSGFuZGxlIHNpbmdsZSBvYmplY3RcbiAgcmV0dXJuIChcbiAgICA8ZGl2XG4gICAgICBzdHlsZT17e1xuICAgICAgICBib3JkZXI6ICcxcHggc29saWQgI2UwZTBlMCcsXG4gICAgICAgIGJvcmRlclJhZGl1czogJzRweCcsXG4gICAgICAgIHBhZGRpbmc6ICcxMnB4JyxcbiAgICAgIH19XG4gICAgPlxuICAgICAge09iamVjdC5lbnRyaWVzKHZhbHVlKS5tYXAoKFtrZXksIHZhbF0pID0+IChcbiAgICAgICAgPGRpdiBrZXk9e2tleX0gc3R5bGU9e3sgbWFyZ2luQm90dG9tOiAnOHB4JyB9fT5cbiAgICAgICAgICA8c3Ryb25nPntrZXl9Ojwvc3Ryb25nPnsnICd9XG4gICAgICAgICAgPHNwYW4gc3R5bGU9e3sgbWFyZ2luTGVmdDogJzhweCcgfX0+e1N0cmluZyh2YWwpfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICApKX1cbiAgICA8L2Rpdj5cbiAgKTtcbn07XG5cbmV4cG9ydCBkZWZhdWx0IFJlbGF0aW9uU2hvdztcbiIsImltcG9ydCBSZWFjdCwgeyB1c2VTdGF0ZSB9IGZyb20gJ3JlYWN0JztcbmltcG9ydCB7IEJveCwgQnV0dG9uLCBGb3JtR3JvdXAsIElucHV0LCBMYWJlbCB9IGZyb20gJ0BhZG1pbmpzL2Rlc2lnbi1zeXN0ZW0nO1xuaW1wb3J0IHsgQWN0aW9uUHJvcHMsIEFwaUNsaWVudCwgdXNlTm90aWNlIH0gZnJvbSAnYWRtaW5qcyc7XG5cbmNvbnN0IENyZWF0ZVJvb21Gb3JtOiBSZWFjdC5GQzxBY3Rpb25Qcm9wcz4gPSAoKSA9PiB7XG4gIGNvbnN0IFtmb3JtRGF0YSwgc2V0Rm9ybURhdGFdID0gdXNlU3RhdGUoe1xuICAgIGNvZGU6ICcnLFxuICAgIHRpdGxlOiAnJyxcbiAgICBzdWJ0aXRsZTogJycsXG4gICAgcHJpY2U6ICcnLFxuICAgIHBlcmlvZDogJycsXG4gICAgYmFkZ2U6ICcnLFxuICAgIHNlY29uZF9iYWRnZTogJycsXG4gICAgZmVhdHVyZXM6ICcnLFxuICAgIGJ1dHRvblRleHQ6ICcnLFxuICAgIGlzQWN0aXZlOiB0cnVlLFxuICB9KTtcblxuICBjb25zdCBbbG9hZGluZywgc2V0TG9hZGluZ10gPSB1c2VTdGF0ZShmYWxzZSk7XG4gIGNvbnN0IGFkZE5vdGljZSA9IHVzZU5vdGljZSgpO1xuXG4gIGNvbnN0IGhhbmRsZVN1Ym1pdCA9IGFzeW5jIChlOiBSZWFjdC5Gb3JtRXZlbnQpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgc2V0TG9hZGluZyh0cnVlKTtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBhcGkgPSBuZXcgQXBpQ2xpZW50KCk7XG4gICAgICBhd2FpdCBhcGkucmVzb3VyY2VBY3Rpb24oe1xuICAgICAgICByZXNvdXJjZUlkOiAnU3Vic2NyaXB0aW9uUGxhbicsXG4gICAgICAgIGFjdGlvbk5hbWU6ICduZXcnLFxuICAgICAgICBkYXRhOiBmb3JtRGF0YSxcbiAgICAgIH0pO1xuXG4gICAgICBhZGROb3RpY2Uoe1xuICAgICAgICBtZXNzYWdlOiAnUGxhbiBjcmVhdGVkIHN1Y2Nlc3NmdWxseSEnLFxuICAgICAgICB0eXBlOiAnc3VjY2VzcycsXG4gICAgICB9KTtcblxuICAgICAgd2luZG93LmxvY2F0aW9uLmhyZWYgPSAnL2FkbWluL3Jlc291cmNlcy9TdWJzY3JpcHRpb25QbGFuJztcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignRXJyb3IgY3JlYXRpbmcgcGxhbjonLCBlcnJvcik7XG4gICAgICBhZGROb3RpY2Uoe1xuICAgICAgICBtZXNzYWdlOiAnRmFpbGVkIHRvIGNyZWF0ZSBwbGFuJyxcbiAgICAgICAgdHlwZTogJ2Vycm9yJyxcbiAgICAgIH0pO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBzZXRMb2FkaW5nKGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgcmV0dXJuIChcbiAgICA8Qm94IHZhcmlhbnQ9XCJ3aGl0ZVwiIHA9XCJ4bFwiPlxuICAgICAgPGZvcm1cbiAgICAgICAgb25TdWJtaXQ9eyhlKSA9PiB7XG4gICAgICAgICAgdm9pZCBoYW5kbGVTdWJtaXQoZSk7XG4gICAgICAgIH19XG4gICAgICA+XG4gICAgICAgIDxGb3JtR3JvdXA+XG4gICAgICAgICAgPExhYmVsIHJlcXVpcmVkPlBsYW4gQ29kZTwvTGFiZWw+XG4gICAgICAgICAgPElucHV0XG4gICAgICAgICAgICB2YWx1ZT17Zm9ybURhdGEuY29kZX1cbiAgICAgICAgICAgIG9uQ2hhbmdlPXsoZTogUmVhY3QuQ2hhbmdlRXZlbnQ8SFRNTElucHV0RWxlbWVudD4pID0+XG4gICAgICAgICAgICAgIHNldEZvcm1EYXRhKHsgLi4uZm9ybURhdGEsIGNvZGU6IGUudGFyZ2V0LnZhbHVlIH0pXG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByZXF1aXJlZFxuICAgICAgICAgIC8+XG4gICAgICAgIDwvRm9ybUdyb3VwPlxuXG4gICAgICAgIDxGb3JtR3JvdXA+XG4gICAgICAgICAgPExhYmVsIHJlcXVpcmVkPlRpdGxlPC9MYWJlbD5cbiAgICAgICAgICA8SW5wdXRcbiAgICAgICAgICAgIHZhbHVlPXtmb3JtRGF0YS50aXRsZX1cbiAgICAgICAgICAgIG9uQ2hhbmdlPXsoZTogUmVhY3QuQ2hhbmdlRXZlbnQ8SFRNTElucHV0RWxlbWVudD4pID0+XG4gICAgICAgICAgICAgIHNldEZvcm1EYXRhKHsgLi4uZm9ybURhdGEsIHRpdGxlOiBlLnRhcmdldC52YWx1ZSB9KVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmVxdWlyZWRcbiAgICAgICAgICAvPlxuICAgICAgICA8L0Zvcm1Hcm91cD5cblxuICAgICAgICA8Rm9ybUdyb3VwPlxuICAgICAgICAgIDxMYWJlbCByZXF1aXJlZD5TdWJ0aXRsZTwvTGFiZWw+XG4gICAgICAgICAgPElucHV0XG4gICAgICAgICAgICB2YWx1ZT17Zm9ybURhdGEuc3VidGl0bGV9XG4gICAgICAgICAgICBvbkNoYW5nZT17KGU6IFJlYWN0LkNoYW5nZUV2ZW50PEhUTUxJbnB1dEVsZW1lbnQ+KSA9PlxuICAgICAgICAgICAgICBzZXRGb3JtRGF0YSh7IC4uLmZvcm1EYXRhLCBzdWJ0aXRsZTogZS50YXJnZXQudmFsdWUgfSlcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJlcXVpcmVkXG4gICAgICAgICAgLz5cbiAgICAgICAgPC9Gb3JtR3JvdXA+XG5cbiAgICAgICAgPEZvcm1Hcm91cD5cbiAgICAgICAgICA8TGFiZWwgcmVxdWlyZWQ+UHJpY2U8L0xhYmVsPlxuICAgICAgICAgIDxJbnB1dFxuICAgICAgICAgICAgdHlwZT1cIm51bWJlclwiXG4gICAgICAgICAgICBzdGVwPVwiMC4wMVwiXG4gICAgICAgICAgICB2YWx1ZT17Zm9ybURhdGEucHJpY2V9XG4gICAgICAgICAgICBvbkNoYW5nZT17KGU6IFJlYWN0LkNoYW5nZUV2ZW50PEhUTUxJbnB1dEVsZW1lbnQ+KSA9PlxuICAgICAgICAgICAgICBzZXRGb3JtRGF0YSh7IC4uLmZvcm1EYXRhLCBwcmljZTogZS50YXJnZXQudmFsdWUgfSlcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJlcXVpcmVkXG4gICAgICAgICAgLz5cbiAgICAgICAgPC9Gb3JtR3JvdXA+XG5cbiAgICAgICAgPEZvcm1Hcm91cD5cbiAgICAgICAgICA8TGFiZWwgcmVxdWlyZWQ+UGVyaW9kPC9MYWJlbD5cbiAgICAgICAgICA8c2VsZWN0XG4gICAgICAgICAgICB2YWx1ZT17Zm9ybURhdGEucGVyaW9kfVxuICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PlxuICAgICAgICAgICAgICBzZXRGb3JtRGF0YSh7IC4uLmZvcm1EYXRhLCBwZXJpb2Q6IGUudGFyZ2V0LnZhbHVlIH0pXG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogJzEwMCUnLCBwYWRkaW5nOiAnOHB4JyB9fVxuICAgICAgICAgID5cbiAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJtb250aFwiPk1vbnRobHk8L29wdGlvbj5cbiAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJ5ZWFyXCI+WWVhcmx5PC9vcHRpb24+XG4gICAgICAgICAgPC9zZWxlY3Q+XG4gICAgICAgIDwvRm9ybUdyb3VwPlxuXG4gICAgICAgIDxCb3ggZGlzcGxheT1cImZsZXhcIiBzdHlsZT17eyBnYXA6ICcxLjVyZW0nIH19PlxuICAgICAgICAgIDxGb3JtR3JvdXA+XG4gICAgICAgICAgICA8TGFiZWw+QmFkZ2U8L0xhYmVsPlxuICAgICAgICAgICAgPElucHV0XG4gICAgICAgICAgICAgIHZhbHVlPXtmb3JtRGF0YS5iYWRnZX1cbiAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlOiBSZWFjdC5DaGFuZ2VFdmVudDxIVE1MSW5wdXRFbGVtZW50PikgPT5cbiAgICAgICAgICAgICAgICBzZXRGb3JtRGF0YSh7IC4uLmZvcm1EYXRhLCBiYWRnZTogZS50YXJnZXQudmFsdWUgfSlcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgLz5cbiAgICAgICAgICA8L0Zvcm1Hcm91cD5cblxuICAgICAgICAgIDxGb3JtR3JvdXA+XG4gICAgICAgICAgICA8TGFiZWw+U2Vjb25kIEJhZGdlPC9MYWJlbD5cbiAgICAgICAgICAgIDxJbnB1dFxuICAgICAgICAgICAgICB2YWx1ZT17Zm9ybURhdGEuc2Vjb25kX2JhZGdlfVxuICAgICAgICAgICAgICBvbkNoYW5nZT17KGU6IFJlYWN0LkNoYW5nZUV2ZW50PEhUTUxJbnB1dEVsZW1lbnQ+KSA9PlxuICAgICAgICAgICAgICAgIHNldEZvcm1EYXRhKHsgLi4uZm9ybURhdGEsIHNlY29uZF9iYWRnZTogZS50YXJnZXQudmFsdWUgfSlcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgLz5cbiAgICAgICAgICA8L0Zvcm1Hcm91cD5cbiAgICAgICAgPC9Cb3g+XG5cbiAgICAgICAgPEZvcm1Hcm91cD5cbiAgICAgICAgICA8TGFiZWw+RmVhdHVyZXMgKGNvbW1hLXNlcGFyYXRlZCk8L0xhYmVsPlxuICAgICAgICAgIDxJbnB1dFxuICAgICAgICAgICAgdmFsdWU9e2Zvcm1EYXRhLmZlYXR1cmVzfVxuICAgICAgICAgICAgb25DaGFuZ2U9eyhlOiBSZWFjdC5DaGFuZ2VFdmVudDxIVE1MSW5wdXRFbGVtZW50PikgPT5cbiAgICAgICAgICAgICAgc2V0Rm9ybURhdGEoeyAuLi5mb3JtRGF0YSwgZmVhdHVyZXM6IGUudGFyZ2V0LnZhbHVlIH0pXG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBwbGFjZWhvbGRlcj1cIkZlYXR1cmUgMSwgRmVhdHVyZSAyLCBGZWF0dXJlIDNcIlxuICAgICAgICAgIC8+XG4gICAgICAgIDwvRm9ybUdyb3VwPlxuXG4gICAgICAgIDxGb3JtR3JvdXA+XG4gICAgICAgICAgPExhYmVsIHJlcXVpcmVkPkJ1dHRvbiBUZXh0PC9MYWJlbD5cbiAgICAgICAgICA8SW5wdXRcbiAgICAgICAgICAgIHZhbHVlPXtmb3JtRGF0YS5idXR0b25UZXh0fVxuICAgICAgICAgICAgb25DaGFuZ2U9eyhlOiBSZWFjdC5DaGFuZ2VFdmVudDxIVE1MSW5wdXRFbGVtZW50PikgPT5cbiAgICAgICAgICAgICAgc2V0Rm9ybURhdGEoeyAuLi5mb3JtRGF0YSwgYnV0dG9uVGV4dDogZS50YXJnZXQudmFsdWUgfSlcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJlcXVpcmVkXG4gICAgICAgICAgLz5cbiAgICAgICAgPC9Gb3JtR3JvdXA+XG5cbiAgICAgICAgPEJ1dHRvbiB0eXBlPVwic3VibWl0XCIgZGlzYWJsZWQ9e2xvYWRpbmd9IHZhcmlhbnQ9XCJvdXRsaW5lZFwiPlxuICAgICAgICAgIHtsb2FkaW5nID8gJ0NyZWF0aW5nLi4uJyA6ICdDcmVhdGUgUGxhbid9XG4gICAgICAgIDwvQnV0dG9uPlxuICAgICAgPC9mb3JtPlxuICAgIDwvQm94PlxuICApO1xufTtcblxuZXhwb3J0IGRlZmF1bHQgQ3JlYXRlUm9vbUZvcm07XG4iLCJpbXBvcnQgUmVhY3QsIHsgdXNlU3RhdGUgfSBmcm9tICdyZWFjdCc7XG5pbXBvcnQge1xuICBCb3gsXG4gIEJ1dHRvbixcbiAgRm9ybUdyb3VwLFxuICBJbnB1dCxcbiAgTGFiZWwsXG4gIFRleHRBcmVhLFxufSBmcm9tICdAYWRtaW5qcy9kZXNpZ24tc3lzdGVtJztcbmltcG9ydCB7IEFjdGlvblByb3BzLCBBcGlDbGllbnQsIHVzZUN1cnJlbnRBZG1pbiwgdXNlTm90aWNlIH0gZnJvbSAnYWRtaW5qcyc7XG5cbmNvbnN0IENyZWF0ZVJvb21Gb3JtOiBSZWFjdC5GQzxBY3Rpb25Qcm9wcz4gPSAoKSA9PiB7XG4gIGNvbnN0IFtjdXJyZW50QWRtaW5dID0gdXNlQ3VycmVudEFkbWluKCk7XG4gIGNvbnN0IFtmb3JtRGF0YSwgc2V0Rm9ybURhdGFdID0gdXNlU3RhdGUoe1xuICAgIG5hbWU6ICcnLFxuICAgIHRvcGljOiAnJyxcbiAgICBkZXNjcmlwdGlvbjogJycsXG4gICAgcHJpdmFjeTogJycsXG4gICAgcm9vbVR5cGU6ICcnLFxuICAgIGNhcGFjaXR5OiAnJyxcbiAgICBmb2N1c01pbnV0ZXM6ICcnLFxuICAgIGJyZWFrTWludXRlczogJycsXG4gICAgdGh1bWJuYWlsVXJsOiAnJyxcbiAgICBhY2Nlc3NDb2RlOiAnJyxcbiAgICBpc0ZlYXR1cmVkOiBmYWxzZSxcbiAgICBjcmVhdG9ySWQ6IGN1cnJlbnRBZG1pbj8uaWQsXG4gIH0pO1xuXG4gIGNvbnN0IFtsb2FkaW5nLCBzZXRMb2FkaW5nXSA9IHVzZVN0YXRlKGZhbHNlKTtcbiAgY29uc3QgYWRkTm90aWNlID0gdXNlTm90aWNlKCk7XG5cbiAgY29uc3QgaGFuZGxlU3VibWl0ID0gYXN5bmMgKGU6IFJlYWN0LkZvcm1FdmVudCkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBzZXRMb2FkaW5nKHRydWUpO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGFwaSA9IG5ldyBBcGlDbGllbnQoKTtcbiAgICAgIGNvbnN0IHJvb20gPSBhd2FpdCBhcGkucmVzb3VyY2VBY3Rpb24oe1xuICAgICAgICByZXNvdXJjZUlkOiAnUm9vbScsXG4gICAgICAgIGFjdGlvbk5hbWU6ICduZXcnLFxuICAgICAgICBkYXRhOiBmb3JtRGF0YSxcbiAgICAgIH0pO1xuXG4gICAgICBpZiAoIXJvb20pIHtcbiAgICAgICAgYWRkTm90aWNlKHtcbiAgICAgICAgICBtZXNzYWdlOiAnUm9vbSBjcmVhdGVkIHVuc3VjY2Vzc2Z1bGx5IScsXG4gICAgICAgICAgdHlwZTogJ2Vycm9yJyxcbiAgICAgICAgfSk7XG4gICAgICAgIHRocm93IG5ldyBFcnJvcignUm9vbSBjcmVhdGlvbiBmYWlsZWQnKTtcbiAgICAgIH1cblxuICAgICAgYWRkTm90aWNlKHtcbiAgICAgICAgbWVzc2FnZTogJ1Jvb20gY3JlYXRlZCBzdWNjZXNzZnVsbHkhJyxcbiAgICAgICAgdHlwZTogJ3N1Y2Nlc3MnLFxuICAgICAgfSk7XG5cbiAgICAgIHdpbmRvdy5sb2NhdGlvbi5ocmVmID0gJy9hZG1pbi9yZXNvdXJjZXMvUm9vbSc7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0Vycm9yIGNyZWF0aW5nIHJvb206JywgZXJyb3IpO1xuICAgICAgYWRkTm90aWNlKHtcbiAgICAgICAgbWVzc2FnZTogJ0ZhaWxlZCB0byBjcmVhdGUgcm9vbScsXG4gICAgICAgIHR5cGU6ICdlcnJvcicsXG4gICAgICB9KTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgc2V0TG9hZGluZyhmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIHJldHVybiAoXG4gICAgPEJveCB2YXJpYW50PVwid2hpdGVcIiBwPVwieGxcIj5cbiAgICAgIDxmb3JtXG4gICAgICAgIG9uU3VibWl0PXsoZSkgPT4ge1xuICAgICAgICAgIHZvaWQgaGFuZGxlU3VibWl0KGUpO1xuICAgICAgICB9fVxuICAgICAgPlxuICAgICAgICA8Rm9ybUdyb3VwPlxuICAgICAgICAgIDxMYWJlbCByZXF1aXJlZD5Sb29tIE5hbWU8L0xhYmVsPlxuICAgICAgICAgIDxJbnB1dFxuICAgICAgICAgICAgdmFsdWU9e2Zvcm1EYXRhLm5hbWV9XG4gICAgICAgICAgICBvbkNoYW5nZT17KGU6IFJlYWN0LkNoYW5nZUV2ZW50PEhUTUxJbnB1dEVsZW1lbnQ+KSA9PlxuICAgICAgICAgICAgICBzZXRGb3JtRGF0YSh7IC4uLmZvcm1EYXRhLCBuYW1lOiBlLnRhcmdldC52YWx1ZSB9KVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmVxdWlyZWRcbiAgICAgICAgICAvPlxuICAgICAgICA8L0Zvcm1Hcm91cD5cblxuICAgICAgICA8Rm9ybUdyb3VwPlxuICAgICAgICAgIDxMYWJlbCByZXF1aXJlZD5Ub3BpYzwvTGFiZWw+XG4gICAgICAgICAgPElucHV0XG4gICAgICAgICAgICB2YWx1ZT17Zm9ybURhdGEudG9waWN9XG4gICAgICAgICAgICBvbkNoYW5nZT17KGU6IFJlYWN0LkNoYW5nZUV2ZW50PEhUTUxJbnB1dEVsZW1lbnQ+KSA9PlxuICAgICAgICAgICAgICBzZXRGb3JtRGF0YSh7IC4uLmZvcm1EYXRhLCB0b3BpYzogZS50YXJnZXQudmFsdWUgfSlcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJlcXVpcmVkXG4gICAgICAgICAgLz5cbiAgICAgICAgPC9Gb3JtR3JvdXA+XG5cbiAgICAgICAgPEZvcm1Hcm91cD5cbiAgICAgICAgICA8TGFiZWw+RGVzY3JpcHRpb248L0xhYmVsPlxuICAgICAgICAgIDxUZXh0QXJlYVxuICAgICAgICAgICAgdmFsdWU9e2Zvcm1EYXRhLmRlc2NyaXB0aW9ufVxuICAgICAgICAgICAgb25DaGFuZ2U9eyhlOiBSZWFjdC5DaGFuZ2VFdmVudDxIVE1MVGV4dEFyZWFFbGVtZW50PikgPT5cbiAgICAgICAgICAgICAgc2V0Rm9ybURhdGEoeyAuLi5mb3JtRGF0YSwgZGVzY3JpcHRpb246IGUudGFyZ2V0LnZhbHVlIH0pXG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogJzEwMCUnIH19XG4gICAgICAgICAgLz5cbiAgICAgICAgPC9Gb3JtR3JvdXA+XG5cbiAgICAgICAgPEJveCBkaXNwbGF5PVwiZmxleFwiIHN0eWxlPXt7IGdhcDogJzEuNXJlbScgfX0+XG4gICAgICAgICAgPEZvcm1Hcm91cD5cbiAgICAgICAgICAgIDxMYWJlbCByZXF1aXJlZD5Qcml2YWN5PC9MYWJlbD5cbiAgICAgICAgICAgIDxzZWxlY3RcbiAgICAgICAgICAgICAgdmFsdWU9e2Zvcm1EYXRhLnByaXZhY3l9XG4gICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT5cbiAgICAgICAgICAgICAgICBzZXRGb3JtRGF0YSh7IC4uLmZvcm1EYXRhLCBwcml2YWN5OiBlLnRhcmdldC52YWx1ZSB9KVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiAnMTAwJScsIHBhZGRpbmc6ICc4cHgnIH19XG4gICAgICAgICAgICA+XG4gICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJQVUJMSUNcIj5QdWJsaWM8L29wdGlvbj5cbiAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cIlBSSVZBVEVcIj5Qcml2YXRlPC9vcHRpb24+XG4gICAgICAgICAgICA8L3NlbGVjdD5cbiAgICAgICAgICA8L0Zvcm1Hcm91cD5cblxuICAgICAgICAgIDxGb3JtR3JvdXA+XG4gICAgICAgICAgICA8TGFiZWwgcmVxdWlyZWQ+Um9vbSBUeXBlPC9MYWJlbD5cbiAgICAgICAgICAgIDxzZWxlY3RcbiAgICAgICAgICAgICAgdmFsdWU9e2Zvcm1EYXRhLnJvb21UeXBlfVxuICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgc2V0Rm9ybURhdGEoeyAuLi5mb3JtRGF0YSwgcm9vbVR5cGU6IGUudGFyZ2V0LnZhbHVlIH0pXG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6ICcxMDAlJywgcGFkZGluZzogJzhweCcgfX1cbiAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cIlNPTE9fU1RVRFlcIj5Tb2xvIFN0dWR5PC9vcHRpb24+XG4gICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJPUEVOX1NUVURZXCI+T3BlbiBTdHVkeTwvb3B0aW9uPlxuICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVwiR1JPVVBfU1RVRFlcIj5Hcm91cCBTdHVkeTwvb3B0aW9uPlxuICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVwiUE9NT0RPUk9cIj5Qb21vZG9ybzwvb3B0aW9uPlxuICAgICAgICAgICAgPC9zZWxlY3Q+XG4gICAgICAgICAgPC9Gb3JtR3JvdXA+XG4gICAgICAgIDwvQm94PlxuXG4gICAgICAgIDxCb3ggZGlzcGxheT1cImZsZXhcIiBzdHlsZT17eyBnYXA6ICcxLjVyZW0nIH19PlxuICAgICAgICAgIDxGb3JtR3JvdXA+XG4gICAgICAgICAgICA8TGFiZWwgcmVxdWlyZWQ+Q2FwYWNpdHk8L0xhYmVsPlxuICAgICAgICAgICAgPElucHV0XG4gICAgICAgICAgICAgIHR5cGU9XCJudW1iZXJcIlxuICAgICAgICAgICAgICBtaW49XCIxXCJcbiAgICAgICAgICAgICAgdmFsdWU9e2Zvcm1EYXRhLmNhcGFjaXR5fVxuICAgICAgICAgICAgICBvbkNoYW5nZT17KGU6IFJlYWN0LkNoYW5nZUV2ZW50PEhUTUxJbnB1dEVsZW1lbnQ+KSA9PlxuICAgICAgICAgICAgICAgIHNldEZvcm1EYXRhKHsgLi4uZm9ybURhdGEsIGNhcGFjaXR5OiBlLnRhcmdldC52YWx1ZSB9KVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIHJlcXVpcmVkXG4gICAgICAgICAgICAvPlxuICAgICAgICAgIDwvRm9ybUdyb3VwPlxuXG4gICAgICAgICAgPEZvcm1Hcm91cD5cbiAgICAgICAgICAgIDxMYWJlbCByZXF1aXJlZD5Gb2N1cyBNaW51dGVzPC9MYWJlbD5cbiAgICAgICAgICAgIDxJbnB1dFxuICAgICAgICAgICAgICB0eXBlPVwibnVtYmVyXCJcbiAgICAgICAgICAgICAgbWluPVwiMVwiXG4gICAgICAgICAgICAgIHZhbHVlPXtmb3JtRGF0YS5mb2N1c01pbnV0ZXN9XG4gICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZTogUmVhY3QuQ2hhbmdlRXZlbnQ8SFRNTElucHV0RWxlbWVudD4pID0+XG4gICAgICAgICAgICAgICAgc2V0Rm9ybURhdGEoeyAuLi5mb3JtRGF0YSwgZm9jdXNNaW51dGVzOiBlLnRhcmdldC52YWx1ZSB9KVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIHJlcXVpcmVkXG4gICAgICAgICAgICAvPlxuICAgICAgICAgIDwvRm9ybUdyb3VwPlxuXG4gICAgICAgICAgPEZvcm1Hcm91cD5cbiAgICAgICAgICAgIDxMYWJlbD5CcmVhayBNaW51dGVzPC9MYWJlbD5cbiAgICAgICAgICAgIDxJbnB1dFxuICAgICAgICAgICAgICB0eXBlPVwibnVtYmVyXCJcbiAgICAgICAgICAgICAgbWluPVwiMFwiXG4gICAgICAgICAgICAgIHZhbHVlPXtmb3JtRGF0YS5icmVha01pbnV0ZXN9XG4gICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZTogUmVhY3QuQ2hhbmdlRXZlbnQ8SFRNTElucHV0RWxlbWVudD4pID0+XG4gICAgICAgICAgICAgICAgc2V0Rm9ybURhdGEoeyAuLi5mb3JtRGF0YSwgYnJlYWtNaW51dGVzOiBlLnRhcmdldC52YWx1ZSB9KVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAvPlxuICAgICAgICAgIDwvRm9ybUdyb3VwPlxuICAgICAgICA8L0JveD5cblxuICAgICAgICA8Rm9ybUdyb3VwPlxuICAgICAgICAgIDxMYWJlbD5UaHVtYm5haWwgVVJMPC9MYWJlbD5cbiAgICAgICAgICA8SW5wdXRcbiAgICAgICAgICAgIHR5cGU9XCJ1cmxcIlxuICAgICAgICAgICAgdmFsdWU9e2Zvcm1EYXRhLnRodW1ibmFpbFVybH1cbiAgICAgICAgICAgIG9uQ2hhbmdlPXsoZTogUmVhY3QuQ2hhbmdlRXZlbnQ8SFRNTElucHV0RWxlbWVudD4pID0+XG4gICAgICAgICAgICAgIHNldEZvcm1EYXRhKHsgLi4uZm9ybURhdGEsIHRodW1ibmFpbFVybDogZS50YXJnZXQudmFsdWUgfSlcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAvPlxuICAgICAgICA8L0Zvcm1Hcm91cD5cblxuICAgICAgICA8Rm9ybUdyb3VwPlxuICAgICAgICAgIDxMYWJlbD5BY2Nlc3MgQ29kZSAoZm9yIHByaXZhdGUgcm9vbXMpPC9MYWJlbD5cbiAgICAgICAgICA8SW5wdXRcbiAgICAgICAgICAgIHZhbHVlPXtmb3JtRGF0YS5hY2Nlc3NDb2RlfVxuICAgICAgICAgICAgb25DaGFuZ2U9eyhlOiBSZWFjdC5DaGFuZ2VFdmVudDxIVE1MSW5wdXRFbGVtZW50PikgPT5cbiAgICAgICAgICAgICAgc2V0Rm9ybURhdGEoeyAuLi5mb3JtRGF0YSwgYWNjZXNzQ29kZTogZS50YXJnZXQudmFsdWUgfSlcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAvPlxuICAgICAgICA8L0Zvcm1Hcm91cD5cblxuICAgICAgICA8Rm9ybUdyb3VwPlxuICAgICAgICAgIDxMYWJlbD5cbiAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICB0eXBlPVwiY2hlY2tib3hcIlxuICAgICAgICAgICAgICBjaGVja2VkPXtmb3JtRGF0YS5pc0ZlYXR1cmVkfVxuICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgc2V0Rm9ybURhdGEoeyAuLi5mb3JtRGF0YSwgaXNGZWF0dXJlZDogZS50YXJnZXQuY2hlY2tlZCB9KVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIHN0eWxlPXt7IG1hcmdpblJpZ2h0OiAnOHB4JyB9fVxuICAgICAgICAgICAgLz5cbiAgICAgICAgICAgIEZlYXR1cmVkIFJvb21cbiAgICAgICAgICA8L0xhYmVsPlxuICAgICAgICA8L0Zvcm1Hcm91cD5cblxuICAgICAgICA8QnV0dG9uIHR5cGU9XCJzdWJtaXRcIiBkaXNhYmxlZD17bG9hZGluZ30gdmFyaWFudD1cIm91dGxpbmVkXCI+XG4gICAgICAgICAge2xvYWRpbmcgPyAnQ3JlYXRpbmcuLi4nIDogJ0NyZWF0ZSBSb29tJ31cbiAgICAgICAgPC9CdXR0b24+XG4gICAgICA8L2Zvcm0+XG4gICAgPC9Cb3g+XG4gICk7XG59O1xuXG5leHBvcnQgZGVmYXVsdCBDcmVhdGVSb29tRm9ybTtcbiIsImltcG9ydCBSZWFjdCBmcm9tICdyZWFjdCc7XG5cbnR5cGUgUHJvcHMgPSB7XG4gIHJlY29yZD86IGFueTtcbiAgcGFyYW0/OiBzdHJpbmc7IC8vIGZpZWxkIG5hbWUgaW4gcmVjb3JkLnBhcmFtc1xuICBhbHQ/OiBzdHJpbmc7XG4gIHdpZHRoPzogbnVtYmVyIHwgc3RyaW5nO1xuICBoZWlnaHQ/OiBudW1iZXIgfCBzdHJpbmc7XG4gIG1heFdpZHRoPzogbnVtYmVyIHwgc3RyaW5nO1xuICBjaXJjbGU/OiBib29sZWFuO1xuICBzdHlsZT86IFJlYWN0LkNTU1Byb3BlcnRpZXM7XG4gIGZhbGxiYWNrPzogc3RyaW5nIHwgbnVsbDtcbn07XG5cbmNvbnN0IEltYWdlUmVuZGVyZXI6IFJlYWN0LkZDPFByb3BzPiA9ICh7XG4gIHJlY29yZCxcbiAgcGFyYW0gPSAnYXZhdGFyVXJsJyxcbiAgYWx0LFxuICB3aWR0aCxcbiAgaGVpZ2h0LFxuICBtYXhXaWR0aCA9IDIwMCxcbiAgY2lyY2xlID0gZmFsc2UsXG4gIHN0eWxlID0ge30sXG4gIGZhbGxiYWNrID0gbnVsbCxcbn0pID0+IHtcbiAgY29uc3QgdXJsID0gKHJlY29yZCBhcyB7IHBhcmFtcz86IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gfSk/LnBhcmFtcz8uW1xuICAgIHBhcmFtXG4gIF0gYXMgc3RyaW5nO1xuICBjb25zdCBzcmMgPSB1cmwgfHwgZmFsbGJhY2s7XG4gIGlmICghc3JjKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgZmluYWxTdHlsZTogUmVhY3QuQ1NTUHJvcGVydGllcyA9IHtcbiAgICBtYXhXaWR0aCxcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgb2JqZWN0Rml0OiAnY292ZXInLFxuICAgIGJvcmRlclJhZGl1czogY2lyY2xlID8gJzUwJScgOiB1bmRlZmluZWQsXG4gICAgLi4uc3R5bGUsXG4gIH07XG4gIHJldHVybiA8aW1nIHNyYz17c3JjfSBhbHQ9e2FsdCA/PyBwYXJhbX0gc3R5bGU9e2ZpbmFsU3R5bGV9IC8+O1xufTtcblxuZXhwb3J0IGRlZmF1bHQgSW1hZ2VSZW5kZXJlcjtcbiIsImltcG9ydCBSZWFjdCBmcm9tICdyZWFjdCc7XG5pbXBvcnQgSW1hZ2VSZW5kZXJlciBmcm9tICcuLi8uLi92aWV3L2NvbXBvbmVudHMvSW1hZ2VSZW5kZXJlci5qcyc7XG5cbmNvbnN0IEF2YXRhclNob3c6IFJlYWN0LkZDPGFueT4gPSAocHJvcHMpID0+IChcbiAgPEltYWdlUmVuZGVyZXJcbiAgICB7Li4ucHJvcHN9XG4gICAgcGFyYW09XCJhdmF0YXJVcmxcIlxuICAgIGFsdD1cIkF2YXRhclwiXG4gICAgbWF4V2lkdGg9ezIwMH1cbiAgICBjaXJjbGVcbiAgLz5cbik7XG5cbmV4cG9ydCBkZWZhdWx0IEF2YXRhclNob3c7XG4iLCJpbXBvcnQgUmVhY3QgZnJvbSAncmVhY3QnO1xuaW1wb3J0IEltYWdlUmVuZGVyZXIgZnJvbSAnLi4vLi4vdmlldy9jb21wb25lbnRzL0ltYWdlUmVuZGVyZXIuanMnO1xuXG5jb25zdCBGbGFnU2hvdzogUmVhY3QuRkM8YW55PiA9IChwcm9wcykgPT4gKFxuICA8SW1hZ2VSZW5kZXJlclxuICAgIHsuLi5wcm9wc31cbiAgICBwYXJhbT1cImNvdW50cnlGbGFnXCJcbiAgICBhbHQ9XCJDb3VudHJ5IEZsYWdcIlxuICAgIG1heFdpZHRoPXsxMDB9XG4gIC8+XG4pO1xuXG5leHBvcnQgZGVmYXVsdCBGbGFnU2hvdztcbiIsImltcG9ydCBSZWFjdCBmcm9tICdyZWFjdCc7XG5pbXBvcnQgSW1hZ2VSZW5kZXJlciBmcm9tICcuLi8uLi92aWV3L2NvbXBvbmVudHMvSW1hZ2VSZW5kZXJlci5qcyc7XG5cbmNvbnN0IEljb25TaG93OiBSZWFjdC5GQzxhbnk+ID0gKHByb3BzKSA9PiAoXG4gIDxJbWFnZVJlbmRlcmVyIHsuLi5wcm9wc30gcGFyYW09XCJpY29uXCIgYWx0PVwiSWNvblwiIG1heFdpZHRoPXsxMDB9IC8+XG4pO1xuXG5leHBvcnQgZGVmYXVsdCBJY29uU2hvdztcbiIsImltcG9ydCBSZWFjdCwgeyB1c2VTdGF0ZSwgdXNlRWZmZWN0IH0gZnJvbSAncmVhY3QnO1xuaW1wb3J0IHtcbiAgQm94LFxuICBJbnB1dCxcbiAgTGFiZWwsXG4gIEJ1dHRvbixcbiAgU2VsZWN0LFxuICBJY29uLFxufSBmcm9tICdAYWRtaW5qcy9kZXNpZ24tc3lzdGVtJztcblxuY29uc3QgQ1JJVEVSSUFfVFlQRVMgPSBbXG4gIHsgdmFsdWU6ICdUQVNLU19DT01QTEVURUQnLCBsYWJlbDogJ1Rhc2tzIENvbXBsZXRlZCcgfSxcbiAgeyB2YWx1ZTogJ0dPQUxTX0NPTVBMRVRFRCcsIGxhYmVsOiAnR29hbHMgQ29tcGxldGVkJyB9LFxuICB7IHZhbHVlOiAnU1RVRFlfSE9VUlMnLCBsYWJlbDogJ1N0dWR5IEhvdXJzJyB9LFxuICB7IHZhbHVlOiAnQ09VUlNFU19DT01QTEVURUQnLCBsYWJlbDogJ0NvdXJzZXMgQ29tcGxldGVkJyB9LFxuICB7IHZhbHVlOiAnVEFTS19DT01QTEVUSU9OX1JBVEUnLCBsYWJlbDogJ1Rhc2sgQ29tcGxldGlvbiBSYXRlICglKScgfSxcbiAgeyB2YWx1ZTogJ0dPQUxfQ09NUExFVElPTl9SQVRFJywgbGFiZWw6ICdHb2FsIENvbXBsZXRpb24gUmF0ZSAoJSknIH0sXG5dO1xuXG5pbnRlcmZhY2UgQ3JpdGVyaWFFZGl0UHJvcHMge1xuICBvbkNoYW5nZTogKHZhbHVlOiBhbnkpID0+IHZvaWQ7XG4gIHZhbHVlOiBzdHJpbmcgfCBvYmplY3Q7XG59XG5cbmNvbnN0IEFjaGlldmVtZW50Q3JpdGVyaWFFZGl0OiBSZWFjdC5GQzxDcml0ZXJpYUVkaXRQcm9wcz4gPSAoe1xuICBvbkNoYW5nZSxcbiAgdmFsdWUsXG59KSA9PiB7XG4gIGNvbnN0IFtjcml0ZXJpYSwgc2V0Q3JpdGVyaWFdID0gdXNlU3RhdGU8XG4gICAgQXJyYXk8eyB0eXBlOiBzdHJpbmc7IHZhbHVlOiBudW1iZXIgfT5cbiAgPihbeyB0eXBlOiAnVEFTS1NfQ09NUExFVEVEJywgdmFsdWU6IDAgfV0pO1xuXG4gIHVzZUVmZmVjdCgoKSA9PiB7XG4gICAgaWYgKEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgICBzZXRDcml0ZXJpYSh2YWx1ZSk7XG4gICAgfSBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09ICdzdHJpbmcnICYmIHZhbHVlKSB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKHZhbHVlKTtcbiAgICAgICAgc2V0Q3JpdGVyaWEoQXJyYXkuaXNBcnJheShwYXJzZWQpID8gcGFyc2VkIDogW3BhcnNlZF0pO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHNldENyaXRlcmlhKFt7IHR5cGU6ICdUQVNLU19DT01QTEVURUQnLCB2YWx1ZTogMCB9XSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh2YWx1ZSAmJiB0eXBlb2YgdmFsdWUgPT09ICdvYmplY3QnKSB7XG4gICAgICBzZXRDcml0ZXJpYShbdmFsdWUgYXMgeyB0eXBlOiBzdHJpbmc7IHZhbHVlOiBudW1iZXIgfV0pO1xuICAgIH1cbiAgfSwgW3ZhbHVlXSk7XG5cbiAgdXNlRWZmZWN0KCgpID0+IHtcbiAgICBvbkNoYW5nZShKU09OLnN0cmluZ2lmeShjcml0ZXJpYSkpO1xuICB9LCBbY3JpdGVyaWEsIG9uQ2hhbmdlXSk7XG5cbiAgY29uc3QgaGFuZGxlVHlwZUNoYW5nZSA9IChpbmRleDogbnVtYmVyLCBzZWxlY3RlZDogYW55KSA9PiB7XG4gICAgY29uc3QgbmV3Q3JpdGVyaWEgPSBbLi4uY3JpdGVyaWFdO1xuICAgIG5ld0NyaXRlcmlhW2luZGV4XS50eXBlID0gc2VsZWN0ZWQ7XG4gICAgc2V0Q3JpdGVyaWEobmV3Q3JpdGVyaWEpO1xuICB9O1xuXG4gIGNvbnN0IGhhbmRsZVZhbHVlQ2hhbmdlID0gKGluZGV4OiBudW1iZXIsIHZhbDogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgbmV3Q3JpdGVyaWEgPSBbLi4uY3JpdGVyaWFdO1xuICAgIG5ld0NyaXRlcmlhW2luZGV4XS52YWx1ZSA9IHZhbDtcbiAgICBzZXRDcml0ZXJpYShuZXdDcml0ZXJpYSk7XG4gIH07XG5cbiAgY29uc3QgYWRkQ3JpdGVyaWEgPSAoKSA9PiB7XG4gICAgc2V0Q3JpdGVyaWEoWy4uLmNyaXRlcmlhLCB7IHR5cGU6ICdUQVNLU19DT01QTEVURUQnLCB2YWx1ZTogMCB9XSk7XG4gIH07XG5cbiAgY29uc3QgcmVtb3ZlQ3JpdGVyaWEgPSAoaW5kZXg6IG51bWJlcikgPT4ge1xuICAgIHNldENyaXRlcmlhKGNyaXRlcmlhLmZpbHRlcigoXywgaSkgPT4gaSAhPT0gaW5kZXgpKTtcbiAgfTtcblxuICByZXR1cm4gKFxuICAgIDxCb3ggd2lkdGg9XCIxMDAlXCI+XG4gICAgICA8Qm94IGRpc3BsYXk9XCJmbGV4XCIganVzdGlmeUNvbnRlbnQ9XCJmbGV4LWVuZFwiPlxuICAgICAgICA8QnV0dG9uIHZhcmlhbnQ9XCJwcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiIG9uQ2xpY2s9e2FkZENyaXRlcmlhfT5cbiAgICAgICAgICA8SWNvbiBpY29uPVwiUGx1c1wiIG1yPVwic21cIiAvPlxuICAgICAgICAgIEFkZCBDcml0ZXJpYVxuICAgICAgICA8L0J1dHRvbj5cbiAgICAgIDwvQm94PlxuXG4gICAgICA8Qm94PlxuICAgICAgICB7Y3JpdGVyaWEubWFwKChjcml0LCBpbmRleCkgPT4gKFxuICAgICAgICAgIDxCb3hcbiAgICAgICAgICAgIGtleT17aW5kZXh9XG4gICAgICAgICAgICBtYj1cImxnXCJcbiAgICAgICAgICAgIGRpc3BsYXk9XCJmbGV4XCJcbiAgICAgICAgICAgIGFsaWduSXRlbXM9XCJlbmRcIlxuICAgICAgICAgICAgc3R5bGU9e3sgZ2FwOiAnMS41cmVtJyB9fVxuICAgICAgICAgID5cbiAgICAgICAgICAgIDxCb3ggd2lkdGg9XCIxMDAlXCI+XG4gICAgICAgICAgICAgIDxMYWJlbD5Dcml0ZXJpYSBUeXBlPC9MYWJlbD5cbiAgICAgICAgICAgICAgPFNlbGVjdFxuICAgICAgICAgICAgICAgIG9wdGlvbnM9e0NSSVRFUklBX1RZUEVTfVxuICAgICAgICAgICAgICAgIHZhbHVlPXtjcml0LnR5cGV9XG4gICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhzZWxlY3RlZCkgPT4gaGFuZGxlVHlwZUNoYW5nZShpbmRleCwgc2VsZWN0ZWQpfVxuICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgPC9Cb3g+XG4gICAgICAgICAgICA8Qm94IHdpZHRoPVwiMTAwJVwiPlxuICAgICAgICAgICAgICA8TGFiZWw+VmFsdWU8L0xhYmVsPlxuICAgICAgICAgICAgICA8SW5wdXRcbiAgICAgICAgICAgICAgICB0eXBlPVwibnVtYmVyXCJcbiAgICAgICAgICAgICAgICB2YWx1ZT17Y3JpdC52YWx1ZX1cbiAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGU6IFJlYWN0LkNoYW5nZUV2ZW50PEhUTUxJbnB1dEVsZW1lbnQ+KSA9PlxuICAgICAgICAgICAgICAgICAgaGFuZGxlVmFsdWVDaGFuZ2UoaW5kZXgsIHBhcnNlSW50KGUudGFyZ2V0LnZhbHVlLCAxMCkgfHwgMClcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgbWluPVwiMFwiXG4gICAgICAgICAgICAgICAgd2lkdGg9XCIxMDAlXCJcbiAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgIDwvQm94PlxuICAgICAgICAgICAgPEJ1dHRvblxuICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgdmFyaWFudD1cImRhbmdlclwiXG4gICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IHJlbW92ZUNyaXRlcmlhKGluZGV4KX1cbiAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgUmVtb3ZlXG4gICAgICAgICAgICA8L0J1dHRvbj5cbiAgICAgICAgICA8L0JveD5cbiAgICAgICAgKSl9XG4gICAgICA8L0JveD5cbiAgICA8L0JveD5cbiAgKTtcbn07XG5cbmV4cG9ydCBkZWZhdWx0IEFjaGlldmVtZW50Q3JpdGVyaWFFZGl0O1xuIiwiQWRtaW5KUy5Vc2VyQ29tcG9uZW50cyA9IHt9XG5pbXBvcnQgRGFzaGJvYXJkIGZyb20gJy4uL3NyYy92aWV3L2Rhc2hib2FyZC9pbmRleCdcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuRGFzaGJvYXJkID0gRGFzaGJvYXJkXG5pbXBvcnQgU3Vic2NyaXB0aW9uUGFnZSBmcm9tICcuLi9zcmMvdmlldy9wYWdlcy9zdWJzY3JpcHRpb24tcGFnZSdcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuU3Vic2NyaXB0aW9uUGFnZSA9IFN1YnNjcmlwdGlvblBhZ2VcbmltcG9ydCBTaWRlYmFyUmVzb3VyY2VTZWN0aW9uIGZyb20gJy4uL3NyYy92aWV3L2xheW91dC9zaWRlYmFyLXJlc291cmNlLXNlY3Rpb24nXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLlNpZGViYXJSZXNvdXJjZVNlY3Rpb24gPSBTaWRlYmFyUmVzb3VyY2VTZWN0aW9uXG5pbXBvcnQgU2lkZWJhckZvb3RlciBmcm9tICcuLi9zcmMvdmlldy9sYXlvdXQvc2lkZWJhci1mb290ZXInXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLlNpZGViYXJGb290ZXIgPSBTaWRlYmFyRm9vdGVyXG5pbXBvcnQgVG9wQmFyIGZyb20gJy4uL3NyYy92aWV3L2xheW91dC90b3AtYmFyJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5Ub3BCYXIgPSBUb3BCYXJcbmltcG9ydCBSZWxhdGlvblNob3cgZnJvbSAnLi4vc3JjL2FkbWluL2NvbXBvbmVudHMvcmVsYXRpb24tc2hvdydcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuUmVsYXRpb25TaG93ID0gUmVsYXRpb25TaG93XG5pbXBvcnQgQ3JlYXRlUGxhbkZvcm0gZnJvbSAnLi4vc3JjL3ZpZXcvY29tcG9uZW50cy9DcmVhdGVQbGFuRm9ybSdcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuQ3JlYXRlUGxhbkZvcm0gPSBDcmVhdGVQbGFuRm9ybVxuaW1wb3J0IENyZWF0ZVJvb21Gb3JtIGZyb20gJy4uL3NyYy92aWV3L2NvbXBvbmVudHMvQ3JlYXRlUm9vbUZvcm0nXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLkNyZWF0ZVJvb21Gb3JtID0gQ3JlYXRlUm9vbUZvcm1cbmltcG9ydCBBdmF0YXJTaG93IGZyb20gJy4uL3NyYy9hZG1pbi9jb21wb25lbnRzL2F2YXRhci1zaG93J1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5BdmF0YXJTaG93ID0gQXZhdGFyU2hvd1xuaW1wb3J0IEZsYWdTaG93IGZyb20gJy4uL3NyYy9hZG1pbi9jb21wb25lbnRzL2ZsYWctc2hvdydcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuRmxhZ1Nob3cgPSBGbGFnU2hvd1xuaW1wb3J0IEljb25TaG93IGZyb20gJy4uL3NyYy9hZG1pbi9jb21wb25lbnRzL2ljb24tc2hvdydcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuSWNvblNob3cgPSBJY29uU2hvd1xuaW1wb3J0IEFjaGlldmVtZW50Q3JpdGVyaWFFZGl0IGZyb20gJy4uL3NyYy92aWV3L2NvbXBvbmVudHMvQWNoaWV2ZW1lbnRDcml0ZXJpYUVkaXQnXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLkFjaGlldmVtZW50Q3JpdGVyaWFFZGl0ID0gQWNoaWV2ZW1lbnRDcml0ZXJpYUVkaXQiXSwibmFtZXMiOlsiZm9ybWF0TnVtYmVyIiwidmFsdWUiLCJJbnRsIiwiTnVtYmVyRm9ybWF0Iiwibm90YXRpb24iLCJmb3JtYXQiLCJmb3JtYXRDdXJyZW5jeSIsInN0eWxlIiwiY3VycmVuY3kiLCJtYXhpbXVtRnJhY3Rpb25EaWdpdHMiLCJEYXNoYm9hcmQiLCJ0cmFuc2xhdGVNZXNzYWdlIiwidXNlVHJhbnNsYXRpb24iLCJkYXRhIiwic2V0RGF0YSIsInVzZVN0YXRlIiwibG9hZGluZyIsInNldExvYWRpbmciLCJ1c2VFZmZlY3QiLCJmZXRjaCIsInRoZW4iLCJyZXNwb25zZSIsImpzb24iLCJjYXRjaCIsImZpbmFsbHkiLCJyZXNvbHZlZCIsInVzZU1lbW8iLCJtZXNzYWdlIiwidXNlckNvdW50IiwiYWN0aXZlUHJvZ3JhbXMiLCJtb250aGx5UmV2ZW51ZSIsImNvbnZlcnNpb25SYXRlIiwibmV3TGVhZHMiLCJyZWNlbnRVc2VycyIsInVwY29taW5nU2Vzc2lvbnMiLCJub3RpZmljYXRpb25zIiwibWV0cmljcyIsImtleSIsImxhYmVsIiwiaWNvbiIsImRlc2NyaXB0aW9uIiwidHJlbmQiLCJmb3JtYXRNZXRyaWNWYWx1ZSIsIm1ldHJpYyIsInRvRml4ZWQiLCJSZWFjdCIsImNyZWF0ZUVsZW1lbnQiLCJCb3giLCJ2YXJpYW50IiwicCIsIm14IiwiZGlzcGxheSIsImp1c3RpZnlDb250ZW50IiwiYWxpZ25JdGVtcyIsImZsZXhXcmFwIiwiZ2FwIiwibWIiLCJIMSIsIkJ1dHRvbiIsInNpemUiLCJJY29uIiwibXIiLCJncmlkVGVtcGxhdGVDb2x1bW5zIiwiZ3JpZEdhcCIsIm1hcCIsImJvcmRlclJhZGl1cyIsImJveFNoYWRvdyIsImZsZXhEaXJlY3Rpb24iLCJjb2xvciIsImJnIiwicm91bmRlZCIsIkxhYmVsIiwibSIsIkJhZGdlIiwiSDUiLCJmb250U2l6ZSIsIlRleHQiLCJtdCIsIm1sIiwiVGFibGUiLCJUYWJsZUhlYWQiLCJUYWJsZVJvdyIsIlRhYmxlQ2VsbCIsInRleHRBbGlnbiIsIlRhYmxlQm9keSIsImxlbmd0aCIsInVzZXIiLCJpZCIsImZvbnRXZWlnaHQiLCJuYW1lIiwiZW1haWwiLCJqb2luZWRBdCIsInN0YXR1cyIsImNvbFNwYW4iLCJTdWJzY3JpcHRpb25Gb3JtIiwicGxhbnMiLCJ1c2VySWQiLCJvblN1Y2Nlc3MiLCJzZWxlY3RlZFBsYW4iLCJzZXRTZWxlY3RlZFBsYW4iLCJiaWxsaW5nQ3ljbGUiLCJzZXRCaWxsaW5nQ3ljbGUiLCJoYW5kbGVTdWJzY3JpYmUiLCJzdWJzY3JpcHRpb25SZXNwb25zZSIsIm1ldGhvZCIsImhlYWRlcnMiLCJib2R5IiwiSlNPTiIsInN0cmluZ2lmeSIsInBsYW5JZCIsInN1YnNjcmlwdGlvbiIsImFtb3VudCIsInByaWNlTW9udGhseSIsInByaWNlWWVhcmx5IiwicGF5bWVudFJlc3BvbnNlIiwic3Vic2NyaXB0aW9uSWQiLCJwYXltZW50Iiwid2luZG93IiwibG9jYXRpb24iLCJocmVmIiwiY2xpZW50X3NlY3JldCIsImVycm9yIiwiY29uc29sZSIsImNsYXNzTmFtZSIsIm9uQ2xpY2siLCJwbGFuIiwiT2JqZWN0IiwiZW50cmllcyIsImZlYXR1cmVzIiwiU3RyaW5nIiwiZGlzYWJsZWQiLCJTdWJzY3JpcHRpb25QYWdlIiwic2V0UGxhbnMiLCJmZXRjaFBsYW5zIiwiaGFuZGxlU3VjY2VzcyIsImFsZXJ0IiwiRnJhZ21lbnQiLCJwYWRkaW5nIiwiU2lkZWJhclJlc291cmNlU2VjdGlvbiIsInJlc291cmNlcyIsImVsZW1lbnRzIiwidXNlTmF2aWdhdGlvblJlc291cmNlcyIsIk5hdmlnYXRpb24iLCJTaWRlYmFyRm9vdGVyIiwiaXNNZW51T3BlbiIsInNldElzTWVudU9wZW4iLCJtZW51UmVmIiwidXNlUmVmIiwicmF3Q3VycmVudEFkbWluIiwidXNlQ3VycmVudEFkbWluIiwiZmFsbGJhY2tQYXRocyIsImxvZ291dFBhdGgiLCJyb290UGF0aCIsInBhdGhzIiwidXNlU2VsZWN0b3IiLCJzdGF0ZSIsInRyYW5zbGF0ZUJ1dHRvbiIsImN1cnJlbnRBZG1pbiIsImN1c3RvbU5hbWUiLCJ1bmRlZmluZWQiLCJkaXNwbGF5TmFtZSIsInRpdGxlIiwic3BsaXQiLCJhdmF0YXJJbml0aWFsIiwiY2hhckF0IiwidG9VcHBlckNhc2UiLCJtZW51SXRlbXMiLCJoYW5kbGVDbGlja091dHNpZGUiLCJldmVudCIsImN1cnJlbnQiLCJ0YXJnZXQiLCJOb2RlIiwiY29udGFpbnMiLCJkb2N1bWVudCIsImFkZEV2ZW50TGlzdGVuZXIiLCJyZW1vdmVFdmVudExpc3RlbmVyIiwiaGFuZGxlQ2FyZFRvZ2dsZSIsInByZXZpb3VzIiwiaGFuZGxlTG9nb3V0IiwibG9nb3V0RXZlbnQiLCJwcmV2ZW50RGVmYXVsdCIsInB4IiwicGIiLCJyZWYiLCJBdmF0YXIiLCJzcmMiLCJhdmF0YXJVcmwiLCJhbHQiLCJpdGVtIiwid2lkdGgiLCJweSIsImNsaWNrRXZlbnQiLCJjdXJzb3IiLCJOQVZCQVJfRkFMTEJBQ0tfU1RZTEUiLCJmcmVlemUiLCJoZWlnaHQiLCJib3JkZXJCb3R0b20iLCJiYWNrZ3JvdW5kQ29sb3IiLCJnZXROYXZCYXJTdHlsZSIsInRoZW1lIiwiVEhFTUUiLCJzaXplcyIsIm5hdmJhckhlaWdodCIsImJvcmRlcnMiLCJkZWZhdWx0IiwiY29sb3JzIiwiY29udGFpbmVyIiwicmVhZFNuYXBzaG90IiwiZmFsbGJhY2siLCJSRURVWF9TVEFURSIsIlRvcEJhciIsInRvZ2dsZVNpZGViYXIiLCJzbmFwc2hvdCIsInRoZW1lU3RhdGUiLCJzZXRUaGVtZVN0YXRlIiwic2F2ZWRUaGVtZSIsImxvY2FsU3RvcmFnZSIsImdldEl0ZW0iLCJhdmFpbGFibGVUaGVtZXMiLCJmaW5kIiwidCIsImJyYW5kaW5nIiwidmVyc2lvbnMiLCJuYXZCYXJTdHlsZSIsImlzRGFya01vZGUiLCJoYW5kbGVUb2dnbGUiLCJ1c2VDYWxsYmFjayIsImF2YWlsYWJsZSIsImxpZ2h0VGhlbWUiLCJkYXJrVGhlbWUiLCJuZXh0VGhlbWUiLCJzZXRJdGVtIiwicmVsb2FkIiwiY29tcGFueU5hbWUiLCJhZG1pblZlcnNpb24iLCJhZG1pbiIsImFwcFZlcnNpb24iLCJhcHAiLCJjc3NDbGFzcyIsInBhZGRpbmdCb3R0b20iLCJwYWRkaW5nVG9wIiwiZmxleCIsImZsZXhHcm93IiwiUmVsYXRpb25TaG93IiwicHJvcGVydHkiLCJyZWNvcmQiLCJwYXJhbXMiLCJwYXRoIiwiQXJyYXkiLCJpc0FycmF5IiwiZm9udFN0eWxlIiwiYm9yZGVyIiwibWFyZ2luIiwibWF4SGVpZ2h0Iiwib3ZlcmZsb3dZIiwic2xpY2UiLCJpbmRleCIsIm1hcmdpbkJvdHRvbSIsInZhbCIsIm1hcmdpbkxlZnQiLCJtYXJnaW5Ub3AiLCJDcmVhdGVSb29tRm9ybSIsImZvcm1EYXRhIiwic2V0Rm9ybURhdGEiLCJjb2RlIiwic3VidGl0bGUiLCJwcmljZSIsInBlcmlvZCIsImJhZGdlIiwic2Vjb25kX2JhZGdlIiwiYnV0dG9uVGV4dCIsImlzQWN0aXZlIiwiYWRkTm90aWNlIiwidXNlTm90aWNlIiwiaGFuZGxlU3VibWl0IiwiZSIsImFwaSIsIkFwaUNsaWVudCIsInJlc291cmNlQWN0aW9uIiwicmVzb3VyY2VJZCIsImFjdGlvbk5hbWUiLCJ0eXBlIiwib25TdWJtaXQiLCJGb3JtR3JvdXAiLCJyZXF1aXJlZCIsIklucHV0Iiwib25DaGFuZ2UiLCJzdGVwIiwicGxhY2Vob2xkZXIiLCJ0b3BpYyIsInByaXZhY3kiLCJyb29tVHlwZSIsImNhcGFjaXR5IiwiZm9jdXNNaW51dGVzIiwiYnJlYWtNaW51dGVzIiwidGh1bWJuYWlsVXJsIiwiYWNjZXNzQ29kZSIsImlzRmVhdHVyZWQiLCJjcmVhdG9ySWQiLCJyb29tIiwiRXJyb3IiLCJUZXh0QXJlYSIsIm1pbiIsImNoZWNrZWQiLCJtYXJnaW5SaWdodCIsIkltYWdlUmVuZGVyZXIiLCJwYXJhbSIsIm1heFdpZHRoIiwiY2lyY2xlIiwidXJsIiwiZmluYWxTdHlsZSIsIm9iamVjdEZpdCIsIkF2YXRhclNob3ciLCJwcm9wcyIsIl9leHRlbmRzIiwiRmxhZ1Nob3ciLCJJY29uU2hvdyIsIkNSSVRFUklBX1RZUEVTIiwiQWNoaWV2ZW1lbnRDcml0ZXJpYUVkaXQiLCJjcml0ZXJpYSIsInNldENyaXRlcmlhIiwicGFyc2VkIiwicGFyc2UiLCJoYW5kbGVUeXBlQ2hhbmdlIiwic2VsZWN0ZWQiLCJuZXdDcml0ZXJpYSIsImhhbmRsZVZhbHVlQ2hhbmdlIiwiYWRkQ3JpdGVyaWEiLCJyZW1vdmVDcml0ZXJpYSIsImZpbHRlciIsIl8iLCJpIiwiY3JpdCIsIlNlbGVjdCIsIm9wdGlvbnMiLCJwYXJzZUludCIsIkFkbWluSlMiLCJVc2VyQ29tcG9uZW50cyIsIkNyZWF0ZVBsYW5Gb3JtIl0sIm1hcHBpbmdzIjoiOzs7Ozs7O0VBZ0VBLE1BQU1BLFlBQVksR0FBSUMsS0FBYSxJQUNqQ0MsSUFBSSxDQUFDQyxZQUFZLENBQUMsT0FBTyxFQUFFO0VBQUVDLEVBQUFBLFFBQVEsRUFBRTtFQUFVLENBQUMsQ0FBQyxDQUFDQyxNQUFNLENBQUNKLEtBQUssQ0FBQztFQUVuRSxNQUFNSyxjQUFjLEdBQUlMLEtBQWEsSUFDbkNDLElBQUksQ0FBQ0MsWUFBWSxDQUFDLE9BQU8sRUFBRTtFQUN6QkksRUFBQUEsS0FBSyxFQUFFLFVBQVU7RUFDakJDLEVBQUFBLFFBQVEsRUFBRSxLQUFLO0VBQ2ZDLEVBQUFBLHFCQUFxQixFQUFFO0VBQ3pCLENBQUMsQ0FBQyxDQUFDSixNQUFNLENBQUNKLEtBQUssQ0FBQztFQUVsQixNQUFNUyxTQUFTLEdBQUdBLE1BQU07SUFDdEIsTUFBTTtFQUFFQyxJQUFBQTtLQUFrQixHQUFHQyxzQkFBYyxFQUFFO0lBQzdDLE1BQU0sQ0FBQ0MsSUFBSSxFQUFFQyxPQUFPLENBQUMsR0FBR0MsZ0JBQVEsQ0FBdUIsSUFBSSxDQUFDO0VBQzVEO0lBQ0EsTUFBTSxDQUFDQyxPQUFPLEVBQUVDLFVBQVUsQ0FBQyxHQUFHRixnQkFBUSxDQUFDLElBQUksQ0FBQztFQUU1Q0csRUFBQUEsaUJBQVMsQ0FBQyxNQUFNO01BQ2RELFVBQVUsQ0FBQyxJQUFJLENBQUM7RUFDaEJFLElBQUFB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
