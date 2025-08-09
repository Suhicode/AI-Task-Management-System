import React, { useState, useMemo } from 'react';
import {
  Box,
  Heading,
  Button,
  useDisclosure,
  SimpleGrid,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Badge,
  Stack,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  useToast,
  Flex,
  InputGroup,
  InputLeftElement,
  Input,
  Select,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { AddIcon, DeleteIcon, EditIcon, SearchIcon, TimeIcon } from '@chakra-ui/icons';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '../context/AuthContext';
import TaskForm from '../components/TaskForm';
import axios from '../config/axios';

type TaskStatus = 'pending' | 'in-progress' | 'completed';
type TaskPriority = 'low' | 'medium' | 'high';
type TaskCategory = 'work' | 'personal' | 'shopping' | 'health' | 'other';

interface Task {
  _id?: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  duration?: number;
  dueDate?: string;
  createdAt?: string;
  updatedAt?: string;
  user?: string;
}

const priorityColors = {
  low: 'green',
  medium: 'yellow',
  high: 'red',
};

const Tasks = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const toast = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  // Fetch tasks
  const { data: tasks = [], isLoading } = useQuery<Task[]>('tasks', async () => {
    const { data } = await axios.get('/tasks');
    return data.data;
  });

  // Delete task mutation
  const deleteTask = useMutation(
    (id: string) => axios.delete(`/tasks/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('tasks');
        toast({
          title: 'Task deleted',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      },
    }
  );

  // Update task status mutation
  const updateTaskStatus = useMutation(
    ({ taskId, status }: { taskId: string; status: string }) =>
      axios.put(`/tasks/${taskId}`, { status }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('tasks');
      },
    }
  );

  // Filter and sort tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      const matchesCategory = categoryFilter === 'all' || task.category === categoryFilter;
      
      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    });
  }, [tasks, searchTerm, statusFilter, priorityFilter, categoryFilter]);

  const handleEdit = (task: Task) => {
    setSelectedTask(task);
    onOpen();
  };

  const handleAddNew = () => {
    setSelectedTask(null);
    onOpen();
  };

  const handleDelete = (id: string) => {
    if (id) {
      deleteTask.mutate(id);
    }
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    updateTaskStatus.mutate({ taskId, status });
  };

  return (
    <Box p={6}>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading as="h1" size="xl">
          Tasks
        </Heading>
        <Button leftIcon={<AddIcon />} colorScheme="blue" onClick={handleAddNew}>
          Add Task
        </Button>
      </Flex>

      {/* Filters */}
      <Card mb={6} bg={cardBg} border="1px" borderColor={borderColor}>
        <CardBody>
          <SimpleGrid columns={{ base: 1, md: 4 }} spacing={4}>
            <Box>
              <Text mb={2} fontWeight="medium">Search</Text>
              <InputGroup>
                <InputLeftElement pointerEvents="none">
                  <SearchIcon color="gray.300" />
                </InputLeftElement>
                <Input
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Box>
            <Box>
              <Text mb={2} fontWeight="medium">Status</Text>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </Select>
            </Box>
            <Box>
              <Text mb={2} fontWeight="medium">Priority</Text>
              <Select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
            </Box>
            <Box>
              <Text mb={2} fontWeight="medium">Category</Text>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="work">Work</option>
                <option value="personal">Personal</option>
                <option value="shopping">Shopping</option>
                <option value="health">Health</option>
                <option value="other">Other</option>
              </Select>
            </Box>
          </SimpleGrid>
        </CardBody>
      </Card>

      {/* Tasks Grid */}
      {isLoading ? (
        <Box textAlign="center" py={10}>
          <Text>Loading tasks...</Text>
        </Box>
      ) : filteredTasks.length === 0 ? (
        <Box textAlign="center" py={10}>
          <Text>No tasks found. Create your first task!</Text>
        </Box>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {filteredTasks.map((task) => (
            <Card key={task._id} bg={cardBg} border="1px" borderColor={borderColor}>
              <CardHeader>
                <Flex justify="space-between" align="center">
                  <Heading size="md">{task.title}</Heading>
                  <Badge colorScheme={priorityColors[task.priority]}>{task.priority}</Badge>
                </Flex>
                <Badge colorScheme={task.status === 'completed' ? 'green' : 'orange'} mt={1}>
                  {task.status}
                </Badge>
              </CardHeader>
              <CardBody pt={0}>
                <Text>{task.description}</Text>
                {task.dueDate && (
                  <Flex align="center" mt={2} color="gray.500">
                    <TimeIcon mr={1} />
                    <Text fontSize="sm">Due: {new Date(task.dueDate).toLocaleDateString()}</Text>
                  </Flex>
                )}
              </CardBody>
              <CardFooter>
                <Flex justify="space-between" w="full">
                  <Select
                    value={task.status}
                    onChange={(e) => task._id && handleStatusChange(task._id, e.target.value as TaskStatus)}
                    size="sm"
                    width="auto"
                    variant="outline"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </Select>
                  <Box>
                    <IconButton
                      aria-label="Edit task"
                      icon={<EditIcon />}
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(task)}
                      mr={2}
                    />
                    <IconButton
                      aria-label="Delete task"
                      icon={<DeleteIcon />}
                      size="sm"
                      variant="ghost"
                      colorScheme="red"
                      onClick={() => task._id && handleDelete(task._id)}
                    />
                  </Box>
                </Flex>
              </CardFooter>
            </Card>
          ))}
        </SimpleGrid>
      )}

      {/* Task Form Modal */}
      <TaskForm isOpen={isOpen} onClose={onClose} task={selectedTask} />
    </Box>
  );
};

export default Tasks;
