import { useTranslation } from 'adminjs';
import {
  Badge,
  Box,
  Button,
  H1,
  H5,
  Icon,
  // InfoBox,
  Label,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Text,
} from '@adminjs/design-system';
import { useEffect, useMemo, useState } from 'react';

type DashboardUser = {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  status?: 'Active' | 'Invited' | 'Suspended';
};

type DashboardSession = {
  id: string;
  title: string;
  instructor: string;
  startTime: string;
  status?: 'Scheduled' | 'Live' | 'Completed';
};

type DashboardNotification = {
  id: string;
  title: string;
  details: string;
  severity?: 'info' | 'success' | 'warning' | 'danger';
};

type DashboardData = {
  message?: string;
  userCount?: number;
  activePrograms?: number;
  monthlyRevenue?: number;
  conversionRate?: number;
  newLeads?: number;
  recentUsers?: DashboardUser[];
  upcomingSessions?: DashboardSession[];
  notifications?: DashboardNotification[];
};

type MetricCard = {
  key: string;
  label: string;
  icon: string;
  value: number;
  description: string;
  format: 'number' | 'currency' | 'percent';
  trend: number;
};

const formatNumber = (value: number) =>
  Intl.NumberFormat('en-US', { notation: 'compact' }).format(value);

const formatCurrency = (value: number) =>
  Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);

const Dashboard = () => {
  const { translateMessage } = useTranslation();
  const [data, setData] = useState<DashboardData | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/admin/api/dashboard')
      .then((response) => response.json())
      .then((data) => setData(data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const resolved = useMemo(() => {
    return {
      message:
        data?.message ??
        'Welcome back to your command center for The Virtual Study Hall.',
      userCount: data?.userCount ?? 0,
      activePrograms: data?.activePrograms ?? 0,
      monthlyRevenue: data?.monthlyRevenue ?? 0,
      conversionRate: data?.conversionRate ?? 0,
      newLeads: data?.newLeads ?? 0,
      recentUsers: data?.recentUsers ?? [],
      upcomingSessions: data?.upcomingSessions ?? [],
      notifications: data?.notifications ?? [],
    };
  }, [data]);

  const metrics: MetricCard[] = [
    {
      key: 'total-users',
      label: 'Total Learners',
      icon: 'Users',
      value: resolved.userCount,
      description: 'Across all active cohorts',
      format: 'number',
      trend: 12,
    },
    {
      key: 'active-programs',
      label: 'Active Programs',
      icon: 'Layers',
      value: resolved.activePrograms ?? 0,
      description: 'Live tracks right now',
      format: 'number',
      trend: 8,
    },
    {
      key: 'monthly-revenue',
      label: 'Monthly Revenue',
      icon: 'DollarSign',
      value: resolved.monthlyRevenue ?? 0,
      description: 'Projected payouts this month',
      format: 'currency',
      trend: 4,
    },
    {
      key: 'conversion-rate',
      label: 'Lead Conversion',
      icon: 'TrendingUp',
      value: resolved.conversionRate ?? 0,
      description: 'Trial to enrollment ratio',
      format: 'percent',
      trend: -2,
    },
    {
      key: 'new-leads',
      label: 'New Leads',
      icon: 'Target',
      value: resolved.newLeads ?? 0,
      description: 'Captured in the last 7 days',
      format: 'number',
      trend: 18,
    },
  ];

  const formatMetricValue = (metric: MetricCard) => {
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

  return (
    <Box variant="grey" p="xl">
      <Box mx="auto">
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap="lg"
          mb="xl"
        >
          <Box>
            <H1 mb="sm">{translateMessage('Welcome to Dashboard')}</H1>
          </Box>
          <Button variant="primary" size="lg">
            <Icon icon="Plus" mr="sm" />
            Create New Room
          </Button>
        </Box>

        <Box
          display="grid"
          gridTemplateColumns="repeat(auto-fit, minmax(220px, 1fr))"
          gridGap="xl"
        >
          {metrics.map((metric) => (
            <Box
              key={metric.key}
              variant="white"
              borderRadius="lg"
              boxShadow="card"
              p="xl"
              display="flex"
              flexDirection="column"
            >
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                mb="lg"
              >
                <Box display="flex" alignItems="center">
                  <Icon
                    icon={metric.icon}
                    size={24}
                    color="primary100"
                    bg="primary20"
                    rounded
                    p="sm"
                    mr="md"
                  />
                  <Label m="0" color="grey60">
                    {metric.label}
                  </Label>
                </Box>
                <Badge
                  variant={metric.trend >= 0 ? 'success' : 'danger'}
                  size="sm"
                >
                  {metric.trend >= 0 ? '+' : ''}
                  {metric.trend}%
                </Badge>
              </Box>
              <H5 fontSize="h2" mb="sm">
                {formatMetricValue(metric)}
              </H5>
              <Text color="grey60">{metric.description}</Text>
            </Box>
          ))}
        </Box>

        {/* <Box
          mt="xl"
          display="grid"
          gridTemplateColumns="repeat(auto-fit, minmax(320px, 1fr))"
          gridGap="xl"
        >
          <Box variant="white" borderRadius="lg" boxShadow="card" p="xl">
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb="lg"
            >
              <H5 m="0">Upcoming sessions</H5>
              <Button variant="text">
                View calendar
                <Icon icon="ArrowRight" ml="sm" />
              </Button>
            </Box>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Session</TableCell>
                  <TableCell>Host</TableCell>
                  <TableCell>Time</TableCell>
                  <TableCell textAlign="right">Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {resolved.upcomingSessions.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell>
                      <Text fontWeight="bold">{session.title}</Text>
                    </TableCell>
                    <TableCell>{session.instructor}</TableCell>
                    <TableCell>{session.startTime}</TableCell>
                    <TableCell textAlign="right">
                      <Badge
                        variant={
                          session.status === 'Live'
                            ? 'success'
                            : session.status === 'Completed'
                              ? 'secondary'
                              : 'info'
                        }
                        size="sm"
                      >
                        {session.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>

          <Box variant="white" borderRadius="lg" boxShadow="card" p="xl">
            <H5 mb="lg">Alerts &amp; notices</H5>
            <Box display="flex" flexDirection="column" gap="lg">
              {resolved.notifications.map((notification) => (
                <InfoBox
                  key={notification.id}
                  title={notification.title}
                  variant="white"
                  illustration={
                    <Icon icon="Bell" size={24} color="primary100" />
                  }
                >
                  <Text color="grey60" mb="sm">
                    {notification.details}
                  </Text>
                  {notification.severity ? (
                    <Badge
                      variant={severityVariantMap[notification.severity]}
                      size="sm"
                    >
                      {notification.severity.toUpperCase()}
                    </Badge>
                  ) : null}
                </InfoBox>
              ))}
            </Box>
          </Box>
        </Box> */}

        <Box variant="white" borderRadius="lg" boxShadow="card" p="xl" mt="xl">
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb="lg"
          >
            <H5 m="0">Recent members</H5>
            <Button variant="outlined">
              Export list
              <Icon icon="Download" ml="sm" />
            </Button>
          </Box>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell textAlign="right">Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {resolved.recentUsers.length > 0 ? (
                resolved.recentUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <Text fontWeight="bold">{user.name}</Text>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.joinedAt}</TableCell>
                    <TableCell textAlign="right">
                      {user.status ? (
                        <Badge
                          variant={
                            user.status === 'Active'
                              ? 'success'
                              : user.status === 'Invited'
                                ? 'info'
                                : 'danger'
                          }
                          size="sm"
                        >
                          {user.status}
                        </Badge>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} textAlign="center">
                    <Text color="grey60">No users found</Text>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      </Box>
    </Box>
  );
};

export default Dashboard;
