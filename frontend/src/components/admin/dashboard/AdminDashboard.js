import React, { useState, useEffect } from 'react';
import {
  Box,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Text,
  Heading,
  Card,
  CardHeader,
  CardBody,
  Stack,
  useToast,
  Spinner,
  Alert,
  AlertIcon,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  HStack,
  VStack
} from '@chakra-ui/react';
import api from '../../../config/axios';
import { FaTasks, FaUsers, FaCheckCircle, FaClock, FaExclamationTriangle, FaListUl, FaUserClock } from 'react-icons/fa';

const StatCard = ({ title, value, icon: Icon, helpText, color = 'blue' }) => (
  <Card h="100%">
    <CardBody>
      <Stack spacing={4} h="100%">
        <Box display="flex" flexDirection="column" h="100%">
          <Box flex="1">
            <Stat>
              <StatLabel color="gray.500" fontSize="sm">{title}</StatLabel>
              <StatNumber fontSize="2xl" fontWeight="bold">{value}</StatNumber>
              {helpText && <StatHelpText m={0}>{helpText}</StatHelpText>}
            </Stat>
          </Box>
          <Box
            p={3}
            bg={`${color}.50`}
            borderRadius="md"
            color={`${color}.500`}
            display="inline-flex"
            alignSelf="flex-end"
            mt={4}
          >
            <Icon size={20} />
          </Box>
        </Box>
      </Stack>
    </CardBody>
  </Card>
);

const AdminDashboard = () => {
  const toast = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
    recentUsers: [],
    error: null
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true);
        
        // Clear previous errors
        setStats(prev => ({ ...prev, error: null }));
        
        // Fetch dashboard stats from the dedicated endpoint
        const statsRes = await api.get('/admin/dashboard/stats', {
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        });
        
        if (statsRes.data?.success) {
          const dashboardStats = statsRes.data.data;
          console.log('Dashboard stats:', dashboardStats);
          
          setStats({
            totalUsers: dashboardStats.totalUsers || 0,
            activeUsers: dashboardStats.activeUsers || 0,
            totalTasks: dashboardStats.totalTasks || 0,
            completedTasks: dashboardStats.completedTasks || 0,
            inProgressTasks: dashboardStats.inProgressTasks || 0,
            pendingTasks: dashboardStats.pendingTasks || 0,
            overdueTasks: dashboardStats.overdueTasks || 0,
            recentUsers: dashboardStats.recentUsers || [],
            error: null
          });
        } else {
          throw new Error(statsRes.data?.message || 'Invalid response format');
        }
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        const errorMessage = error.response?.data?.message || error.message || 'Failed to load dashboard data';
        
        setStats(prev => ({
          ...prev,
          error: errorMessage
        }));
        
        // Only show toast for non-401 errors (to avoid duplicate messages for auth issues)
        if (error.response?.status !== 401) {
          toast({
            title: 'Error',
            description: errorMessage,
            status: 'error',
            duration: 5000,
            isClosable: true,
            position: 'top-right'
          });
        }
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchStats();
    
    // Set up polling to refresh stats every 30 seconds
    const intervalId = setInterval(fetchStats, 30000);
    
    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, [toast]);

  const getStatusBadge = (status) => {
    const statusMap = {
      active: { color: 'green', label: 'Active' },
      inactive: { color: 'gray', label: 'Inactive' },
      pending: { color: 'orange', label: 'Pending' }
    };
    
    const statusInfo = statusMap[status.toLowerCase()] || { color: 'gray', label: status };
    return (
      <Badge colorScheme={statusInfo.color}>
        {statusInfo.label}
      </Badge>
    );
  };

  return (
    <Box>
      <Heading mb={6} size="lg">Dashboard Overview</Heading>
      
      {isLoading ? (
        <Box textAlign="center" py={10}>
          <Spinner size="xl" />
          <Text mt={4}>Loading dashboard data...</Text>
        </Box>
      ) : (
        <VStack spacing={6} align="stretch">
          {/* Summary Stats */}
          <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              icon={FaUsers}
              helpText={`${stats.activeUsers} active users`}
              color="blue"
            />
            <StatCard
              title="Total Tasks"
              value={stats.totalTasks}
              icon={FaTasks}
              helpText={`${stats.completedTasks} completed`}
              color="green"
            />
            <StatCard
              title="In Progress"
              value={stats.inProgressTasks}
              icon={FaClock}
              helpText={`${stats.pendingTasks} pending`}
              color="yellow"
            />
            <StatCard
              title="Overdue"
              value={stats.overdueTasks}
              icon={FaExclamationTriangle}
              helpText="Tasks past deadline"
              color="red"
            />
          </SimpleGrid>

          {/* Recent Users */}
          <Card>
            <CardHeader>
              <HStack justify="space-between" align="center">
                <Heading size="md">Recent Users</Heading>
                <FaUserClock color="var(--chakra-colors-blue-500)" />
              </HStack>
            </CardHeader>
            <CardBody>
              {stats.recentUsers.length > 0 ? (
                <Table variant="simple" size="sm">
                  <Thead>
                    <Tr>
                      <Th>Name</Th>
                      <Th>Email</Th>
                      <Th>Status</Th>
                      <Th>Role</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {stats.recentUsers.map((user) => (
                      <Tr key={user.id}>
                        <Td>{user.name || 'N/A'}</Td>
                        <Td>{user.email}</Td>
                        <Td>{getStatusBadge(user.status || 'active')}</Td>
                        <Td>{user.role || 'user'}</Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              ) : (
                <Text>No recent users found</Text>
              )}
            </CardBody>
          </Card>

          {/* Task Summary */}
          <Card>
            <CardHeader>
              <HStack justify="space-between" align="center">
                <Heading size="md">Task Summary</Heading>
                <FaListUl color="var(--chakra-colors-green-500)" />
              </HStack>
            </CardHeader>
            <CardBody>
              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
                <StatCard
                  title="Completed"
                  value={stats.completedTasks}
                  icon={FaCheckCircle}
                  helpText={`${stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}% of total`}
                  color="green"
                />
                <StatCard
                  title="In Progress"
                  value={stats.inProgressTasks}
                  icon={FaClock}
                  helpText={`${stats.totalTasks > 0 ? Math.round((stats.inProgressTasks / stats.totalTasks) * 100) : 0}% of total`}
                  color="yellow"
                />
                <StatCard
                  title="Pending"
                  value={stats.pendingTasks}
                  icon={FaClock}
                  helpText={`${stats.totalTasks > 0 ? Math.round((stats.pendingTasks / stats.totalTasks) * 100) : 0}% of total`}
                  color="orange"
                />
              </SimpleGrid>
            </CardBody>
          </Card>
        </VStack>
      )}
      
      {stats.error && (
        <Alert status="error" mt={4}>
          <AlertIcon />
          {stats.error}
        </Alert>
      )}
    </Box>
  );
};

export default AdminDashboard;
