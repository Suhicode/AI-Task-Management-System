import React from 'react';
import {
  Box,
  Heading,
  VStack,
  HStack,
  Text,
  Badge,
  Card,
  CardHeader,
  CardBody,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Select,
  Flex,
  Input,
  InputGroup,
  InputLeftElement,
} from '@chakra-ui/react';
import { SettingsIcon, SearchIcon } from '@chakra-ui/icons';
import { FaClock, FaCalendarAlt } from 'react-icons/fa';

const UserTasks = () => {
  // Mock data - replace with actual API calls
  const tasks = [
    {
      id: 1,
      title: 'Complete Project Documentation',
      description: 'Write technical documentation for the new features',
      priority: 'High',
      status: 'In Progress',
      dueDate: '2025-06-20',
      timeEstimate: '4 hours',
    },
    {
      id: 2,
      title: 'Review Pull Requests',
      description: 'Review and merge pending pull requests',
      priority: 'Medium',
      status: 'Pending',
      dueDate: '2025-06-15',
      timeEstimate: '2 hours',
    },
    {
      id: 3,
      title: 'Bug Fixes for Release',
      description: 'Fix critical bugs before the next release',
      priority: 'Critical',
      status: 'Completed',
      dueDate: '2025-06-10',
      timeEstimate: '6 hours',
    },
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'green';
      case 'in progress':
        return 'blue';
      case 'pending':
        return 'yellow';
      default:
        return 'gray';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case 'critical':
        return 'red';
      case 'high':
        return 'orange';
      case 'medium':
        return 'blue';
      case 'low':
        return 'green';
      default:
        return 'gray';
    }
  };

  return (
    <Box>
      <HStack justify="space-between" mb={6}>
        <Heading size="lg">My Tasks</Heading>
        <HStack spacing={4}>
          <InputGroup maxW="300px">
            <InputLeftElement pointerEvents="none">
              <SearchIcon color="gray.300" />
            </InputLeftElement>
            <Input placeholder="Search tasks..." />
          </InputGroup>
          <Select maxW="200px" placeholder="Filter by status">
            <option value="all">All Tasks</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </Select>
        </HStack>
      </HStack>

      <VStack spacing={4} align="stretch">
        {tasks.map((task) => (
          <Card key={task.id}>
            <CardHeader>
              <Flex justify="space-between" align="center">
                <Box>
                  <Heading size="md" mb={2}>{task.title}</Heading>
                  <HStack spacing={4}>
                    <Badge colorScheme={getPriorityColor(task.priority)}>
                      {task.priority}
                    </Badge>
                    <Badge colorScheme={getStatusColor(task.status)}>
                      {task.status}
                    </Badge>
                  </HStack>
                </Box>
                <Menu>
                  <MenuButton
                    as={IconButton}
                    icon={<SettingsIcon />}
                    variant="ghost"
                    size="sm"
                  />
                  <MenuList>
                    <MenuItem>Mark as Complete</MenuItem>
                    <MenuItem>Edit Task</MenuItem>
                    <MenuItem>Add Comment</MenuItem>
                  </MenuList>
                </Menu>
              </Flex>
            </CardHeader>
            <CardBody pt={0}>
              <Text color="gray.600" mb={4}>{task.description}</Text>
              <HStack spacing={4} color="gray.500" fontSize="sm">
                <HStack>
                  <FaCalendarAlt />
                  <Text>Due: {task.dueDate}</Text>
                </HStack>
                <HStack>
                  <FaClock />
                  <Text>Est: {task.timeEstimate}</Text>
                </HStack>
              </HStack>
            </CardBody>
          </Card>
        ))}
      </VStack>
    </Box>
  );
};

export default UserTasks;
