import React, { useState, useEffect } from 'react';
import {
  Box,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Button,
  Heading,
  HStack,
  Badge,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  Avatar,
  useToast,
  Progress,
  TableContainer,
  SimpleGrid,
  Card,
  CardHeader,
  CardBody,
  Text,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Spinner
} from '@chakra-ui/react';
import { SettingsIcon, WarningIcon } from '@chakra-ui/icons';
import { FiPlus } from 'react-icons/fi';
import { FiSearch } from 'react-icons/fi';
import { FiUsers } from 'react-icons/fi';
import AddUserModal from './AddUserModal';
import api from '../../../config/axios';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const toast = useToast();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/admin/users');
        setUsers(response.data.data.map(user => ({
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role.charAt(0).toUpperCase() + user.role.slice(1),
          status: user.isActive ? 'Active' : 'Inactive',
          tasks: 0,
          lastActive: user.lastActive ? new Date(user.lastActive).toISOString().split('T')[0] : 'Never',
        })));
      } catch (error) {
        toast({
          title: 'Error loading users',
          description: error.response?.data?.message || 'Failed to fetch users',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [toast]);

  const handleEditClick = (user) => {
    if (!user?._id && !user?.id) {
      toast({
        title: 'Invalid user data',
        description: 'Cannot edit user without a valid ID',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      return;
    }
    
    setCurrentUser({
      id: user._id || user.id, // Handle both _id (MongoDB) and id formats
      name: user.name,
      email: user.email,
      role: user.role.toLowerCase(),
      isActive: user.status === 'Active'
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateUser = async (userData) => {
    if (!userData?.id) {
      toast({
        title: 'Cannot update user',
        description: 'No user ID provided',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      return;
    }
    
    try {
      const response = await api.put(`/admin/users/${userData.id}`, {
        name: userData.name,
        email: userData.email,
        role: userData.role,
        isActive: Boolean(userData.isActive) // Ensure boolean value
      });

      setUsers(users.map(user => 
        user.id === userData.id 
          ? {
              ...user,
              name: response.data.data.name,
              email: response.data.data.email,
              role: response.data.data.role.charAt(0).toUpperCase() + response.data.data.role.slice(1),
              status: response.data.data.isActive ? 'Active' : 'Inactive'
            } 
          : user
      ));

      setIsEditModalOpen(false);
      
      toast({
        title: 'User updated successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Error updating user:', error);
      
      let errorMessage = 'Something went wrong';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        errorMessage = Object.values(error.response.data.errors)
          .map(err => err.msg || err)
          .join('. ');
      }
      
      toast({
        title: 'Error updating user',
        description: errorMessage,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const handleAddUser = async (userData) => {
    try {
      const response = await api.post('/admin/users', {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: userData.role,
        isActive: true
      });
      
      const newUser = {
        id: response.data.data._id,
        name: response.data.data.name,
        email: response.data.data.email,
        role: response.data.data.role.charAt(0).toUpperCase() + response.data.data.role.slice(1),
        status: response.data.data.isActive ? 'Active' : 'Inactive',
        tasks: 0,
        lastActive: new Date().toISOString().split('T')[0],
      };
      
      setUsers([...users, newUser]);
      
      toast({
        title: 'User added successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Error adding user:', error);
      
      let errorMessage = 'Something went wrong';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        errorMessage = Object.values(error.response.data.errors)
          .map(err => err.msg || err)
          .join('. ');
      }
      
      toast({
        title: 'Error adding user',
        description: errorMessage,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const EmptyUsersState = () => (
    <Box textAlign="center" py={10} px={6}>
      <FiUsers size={40} color="gray.400" style={{ display: 'inline-block' }} />
      <Heading as="h2" size="lg" mt={4} mb={2}>
        No users yet
      </Heading>
      <Text color="gray.500" mb={4}>
        Get started by adding your first user
      </Text>
      <Button 
        leftIcon={<FiPlus />} 
        colorScheme="blue" 
        onClick={() => setIsAddModalOpen(true)}
      >
        Add User
      </Button>
    </Box>
  );

  const NoResultsState = () => (
    <Box textAlign="center" py={10} px={6}>
      <FiSearch size={40} color="gray.400" style={{ display: 'inline-block' }} />
      <Heading as="h2" size="lg" mt={4} mb={2}>
        No users found
      </Heading>
      <Text color="gray.500">
        Try adjusting your search criteria
      </Text>
    </Box>
  );

  const LoadingState = () => (
    <Box textAlign="center" py={10} px={6}>
      <Spinner size="xl" thickness="4px" speed="0.65s" />
      <Text mt={4}>Loading users...</Text>
    </Box>
  );

  const UserActivityLog = ({ userId }) => {
    const [activities, setActivities] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    
    useEffect(() => {
      const fetchActivities = async () => {
        if (!userId) return;
        setIsLoading(true);
        try {
          const response = await api.get(`/admin/users/${userId}/activities`);
          setActivities(response.data.data || []);
        } catch (error) {
          console.error('Error fetching activities:', error);
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchActivities();
    }, [userId]);

    return (
      <Box mt={4} borderWidth="1px" borderRadius="lg" p={4}>
        <Heading size="md" mb={4}>User Activity</Heading>
        {isLoading ? (
          <Spinner />
        ) : activities.length === 0 ? (
          <Text color="gray.500">No recent activity</Text>
        ) : (
          <Table variant="simple">
            <Thead>
              <Tr>
                <Th>Action</Th>
                <Th>Timestamp</Th>
                <Th>Details</Th>
              </Tr>
            </Thead>
            <Tbody>
              {activities.map(activity => (
                <Tr key={activity.id}>
                  <Td>{activity.action}</Td>
                  <Td>{new Date(activity.timestamp).toLocaleString()}</Td>
                  <Td>{activity.details}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </Box>
    );
  };

  return (
    <Box p="4">
      <Heading size="lg" mb="6">Users</Heading>
      
      <HStack mb="6">
        <InputGroup maxW="300px">
          <InputLeftElement pointerEvents="none">
            <FiSearch color="gray.300" />
          </InputLeftElement>
          <Input 
            placeholder="Search users..." 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </InputGroup>
        <Select placeholder="Filter by role" w="200px">
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </Select>
        <Button 
          leftIcon={<FiPlus />} 
          colorScheme="blue"
          onClick={() => setIsAddModalOpen(true)}
          ml="auto"
        >
          Add User
        </Button>
      </HStack>

      <TableContainer>
        <Table variant="striped" colorScheme="gray">
          <Thead>
            <Tr>
              <Th>User</Th>
              <Th>Email</Th>
              <Th>Role</Th>
              <Th>Status</Th>
              <Th>Tasks</Th>
              <Th>Last Active</Th>
              <Th width="50px"></Th>
            </Tr>
          </Thead>
          <Tbody>
            {isLoading ? (
              <Tr>
                <Td colSpan={8}>
                  <LoadingState />
                </Td>
              </Tr>
            ) : filteredUsers.length === 0 ? (
              <Tr>
                <Td colSpan={8}>
                  {searchQuery ? (
                    <NoResultsState />
                  ) : (
                    <EmptyUsersState />
                  )}
                </Td>
              </Tr>
            ) : (
              filteredUsers.map((user) => (
                <Tr key={user.id}>
                  <Td fontWeight="medium">{user.name}</Td>
                  <Td>{user.email}</Td>
                  <Td>
                    <Badge 
                      colorScheme={user.role === 'Admin' ? 'purple' : 'blue'}
                      borderRadius="full"
                      px="2"
                    >
                      {user.role}
                    </Badge>
                  </Td>
                  <Td>
                    <Badge 
                      colorScheme={user.status === 'Active' ? 'green' : 'red'}
                      variant="subtle"
                    >
                      {user.status}
                    </Badge>
                  </Td>
                  <Td>
                    <Progress value={user.tasks || 0} size="sm" colorScheme="blue" />
                  </Td>
                  <Td>{user.lastActive || 'Never'}</Td>
                  <Td>
                    <IconButton
                      icon={<SettingsIcon />}
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditClick(user)}
                      aria-label="Edit user"
                    />
                  </Td>
                </Tr>
              ))
            )}
          </Tbody>
        </Table>
      </TableContainer>
      
      <AddUserModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onUserAdded={handleAddUser}
      />
      
      {currentUser && (
        <AddUserModal 
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setCurrentUser(null);
          }}
          onUserAdded={handleUpdateUser}
          isEditMode={true}
          initialData={currentUser}
        />
      )}
      
      {filteredUsers.length > 0 && (
        <Box mt={4}>
          {filteredUsers.map(user => (
            <Box key={user.id} mb={4}>
              <UserActivityLog userId={user.id} />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default AdminUsers;
