import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Flex,
  Heading,
  Text,
  Button,
  useDisclosure,
  useToast,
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
  useColorModeValue,
  Progress,
  Select,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
} from '@chakra-ui/react';
import { AddIcon, DeleteIcon, EditIcon, HamburgerIcon, TimeIcon } from '@chakra-ui/icons';
import { useQuery, useMutation, useQueryClient, QueryClient } from 'react-query';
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

const statusColors = {
  pending: 'gray',
  'in-progress': 'blue',
  completed: 'green',
};

const Dashboard: React.FC = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [tasks, setTasks] = useState<Task[]>([]);
  const cardBg = useColorModeValue('white', 'gray.800');

  // Fetch tasks
  const { isLoading } = useQuery<Task[]>('tasks', async () => {
    const { data } = await axios.get('/tasks');
    setTasks(data.data);
    return data.data;
  });

  const taskStats = useMemo(() => {
    const taskList = Array.isArray(tasks) ? tasks : [];
    const pending = taskList.filter((task) => task.status === 'pending');
    const inProgress = taskList.filter((task) => task.status === 'in-progress');
    const completed = taskList.filter((task) => task.status === 'completed');
    const totalTasks = taskList.length;
    const completedTasksCount = completed.length;
    const completionPercentage = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;

    return {
      pending,
      inProgress,
      completed,
      completionPercentage,
    };
  }, [tasks]);

  const { pending, inProgress, completed, completionPercentage } = taskStats || {};

  // Define the error type for axios errors
  interface AxiosError extends Error {
    response?: {
      data?: {
        message?: string;
      };
      status?: number;
      headers?: Record<string, unknown>;
    };
    message: string;
  }

  // Delete task mutation with enhanced error handling
  const deleteTask = useMutation(
    async (id: string) => {
      console.log(`[${new Date().toISOString()}] Deleting task with ID:`, id);
      
      if (!id) {
        console.error('No task ID provided for deletion');
        throw new Error('No task ID provided');
      }

      try {
        // Add a small delay to allow the UI to update
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const response = await axios.delete(`/tasks/${id}`, {
          validateStatus: (status) => status < 500, // Don't throw on 4xx errors
        });
        
        console.log('Delete response:', response.data);
        
        if (!response.data?.success) {
          throw new Error(response.data?.message || 'Failed to delete task');
        }
        
        return response.data;
        
      } catch (error: unknown) {
        const axiosError = error as AxiosError;
        const errorDetails = {
          message: axiosError.message,
          status: axiosError.response?.status,
          data: axiosError.response?.data,
        };
        
        console.error('Delete task error:', errorDetails);
        
        // Rethrow with a more user-friendly message
        const errorMessage = axiosError.response?.data?.message || 
                           axiosError.message || 
                           'Failed to delete task. Please try again.';
        throw new Error(errorMessage);
      }
    },
    {
      onSuccess: (data, variables) => {
        console.log('Delete successful for task ID:', variables);
        queryClient.invalidateQueries('tasks');
        toast({
          title: 'Task deleted',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      },
      onError: (error: unknown, variables) => {
        const axiosError = error as AxiosError;
        console.error('Mutation error for task ID:', variables, error);
        const errorMessage = axiosError.response?.data?.message || 
                           axiosError.message || 
                           'Failed to delete task. Please try again.';
        
        toast({
          title: 'Error deleting task',
          description: errorMessage,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      },
    }
  );

  const handleDelete = (id: string) => {
    if (!id) return;
    deleteTask.mutate(id);
  };

  const handleStatusChange = (status: TaskStatus) => {
    if (selectedTask?._id) {
      updateTaskStatus.mutate({ taskId: selectedTask._id, status });
    }
  };

  // Update task status
  const updateTaskStatus = useMutation(
    ({ taskId, status }: { taskId: string; status: string }) =>
      axios.put(`/tasks/${taskId}`, { status }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('tasks');
      },
      onError: () => {
        toast({
          title: 'Error updating task',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      },
    }
  );

  const handleEdit = (task: Task) => {
    setSelectedTask(task);
    onOpen();
  };

  const handleTaskStatusChange = (status: TaskStatus) => {
    if (selectedTask?._id) {
      updateTaskStatus.mutate({ taskId: selectedTask._id, status });
    }
  };

  const handleAddNew = () => {
    setSelectedTask(null);
    onOpen();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Box minH="100vh" bg="gray.50">
      {/* Header */}
      <Box bg="white" boxShadow="sm" px={4} py={3} mb={6}>
        <Flex justify="space-between" align="center" maxW="1200px" mx="auto">
          <Heading size="lg" color="blue.600">
            TaskMaster
          </Heading>
          <Flex align="center" gap={4}>
            <Text>{user?.name}</Text>
            <Button colorScheme="blue" variant="ghost" onClick={handleLogout}>
              Logout
            </Button>
          </Flex>
        </Flex>
      </Box>

      {/* Main Content */}
      <Box maxW="1200px" mx="auto" px={4}>
        {/* Stats */}
        <SimpleGrid columns={{ base: 1, md: 4 }} spacing={4} mb={6}>
          <Card bg={cardBg}>
            <CardBody>
              <Text color="gray.500" fontSize="sm">
                Total Tasks
              </Text>
              <Heading size="lg">{tasks.length}</Heading>
              <Progress mt={2} size="xs" value={100} colorScheme="blue" />
            </CardBody>
          </Card>
          <Card bg={cardBg}>
            <CardBody>
              <Text color="gray.500" fontSize="sm">
                Pending
              </Text>
              <Heading size="lg">{pending.length}</Heading>
              <Progress mt={2} size="xs" value={100} colorScheme="gray" />
            </CardBody>
          </Card>
          <Card bg={cardBg}>
            <CardBody>
              <Text color="gray.500" fontSize="sm">
                In Progress
              </Text>
              <Heading size="lg">{inProgress.length}</Heading>
              <Progress mt={2} size="xs" value={100} colorScheme="blue" />
            </CardBody>
          </Card>
          <Card bg={cardBg}>
            <CardBody>
              <Text color="gray.500" fontSize="sm">
                Completed
              </Text>
              <Heading size="lg">
                {completed.length} ({completionPercentage}%)
              </Heading>
              <Progress
                mt={2}
                size="xs"
                value={completionPercentage}
                colorScheme="green"
              />
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Add Task Button */}
        <Flex justify="flex-end" mb={6}>
          <Button
            leftIcon={<AddIcon />}
            colorScheme="blue"
            onClick={handleAddNew}
          >
            Add Task
          </Button>
        </Flex>

        {/* Task Boards */}
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
          {/* Pending Tasks */}
          <Box>
            <Text fontWeight="bold" mb={4}>
              Pending ({pending.length})
            </Text>
            <Stack spacing={4}>
              {pending.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
              {pending.length === 0 && (
                <Text color="gray.500" textAlign="center" py={4}>
                  No pending tasks
                </Text>
              )}
            </Stack>
          </Box>

          {/* In Progress Tasks */}
          <Box>
            <Text fontWeight="bold" mb={4}>
              In Progress ({inProgress.length})
            </Text>
            <Stack spacing={4}>
              {inProgress.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
              {inProgress.length === 0 && (
                <Text color="gray.500" textAlign="center" py={4}>
                  No tasks in progress
                </Text>
              )}
            </Stack>
          </Box>

          {/* Completed Tasks */}
          <Box>
            <Text fontWeight="bold" mb={4}>
              Completed ({completed.length})
            </Text>
            <Stack spacing={4}>
              {completed.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
              {completed.length === 0 && (
                <Text color="gray.500" textAlign="center" py={4}>
                  No completed tasks
                </Text>
              )}
            </Stack>
          </Box>
        </SimpleGrid>
      </Box>

      {/* Task Form Modal */}
      <TaskForm
        isOpen={isOpen}
        onClose={onClose}
        task={selectedTask}
      />
    </Box>
  );
};

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void | Promise<void>;
  onStatusChange: (status: TaskStatus) => void | Promise<void>;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as TaskStatus;
    onStatusChange(newStatus);
  };
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  return (
    <Card
      bg={cardBg}
      borderLeft="4px"
      borderLeftColor={priorityColors[task.priority]}
      borderTop="1px"
      borderTopColor={borderColor}
      _hover={{ transform: 'translateY(-2px)', shadow: 'md' }}
      transition="all 0.2s"
    >
      <CardHeader pb={0}>
        <Flex justify="space-between" align="flex-start">
          <Box>
            <Select
              value={task.status}
              onChange={handleStatusChange}
              size="xs"
              width="auto"
              variant="unstyled"
              cursor="pointer"
              fontWeight="bold"
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </Select>
            <Heading size="sm" noOfLines={1}>
              {task.title}
            </Heading>
          </Box>
          <Menu>
            <MenuButton
              as={IconButton}
              aria-label="Task options"
              icon={<HamburgerIcon />}
              variant="ghost"
              size="sm"
            />
            <MenuList>
              <MenuItem icon={<EditIcon />} onClick={() => onEdit(task)}>
                Edit
              </MenuItem>
              <MenuItem
                icon={<DeleteIcon />}
                color="red.500"
                isDisabled={!task._id}
                onClick={() => task._id && onDelete(task._id)}
              >
                Delete
              </MenuItem>
            </MenuList>
          </Menu>
        </Flex>
      </CardHeader>
      <CardBody pt={2} pb={2}>
        <Text fontSize="sm" color="gray.600" noOfLines={2}>
          {task.description || 'No description'}
        </Text>
      </CardBody>
      <CardFooter pt={0}>
        <Flex justify="space-between" w="100%" align="center">
          <Flex align="center">
            <TimeIcon mr={1} color="gray.500" />
            <Text fontSize="xs" color="gray.500">
              {task.duration ? `${task.duration} min` : 'No duration'}
            </Text>
          </Flex>
          <Badge colorScheme={priorityColors[task.priority]}>
            {task.priority}
          </Badge>
        </Flex>
      </CardFooter>
    </Card>
  );
};

export default Dashboard;
