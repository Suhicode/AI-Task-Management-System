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
  VStack,
  Badge,
  IconButton,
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
  ButtonGroup,
  usePrefersReducedMotion,
  Fade,
  ScaleFade,
  SlideFade,
  Collapse,
  Checkbox
} from '@chakra-ui/react';
import { 
  ChevronDownIcon, 
  SettingsIcon, 
  WarningIcon, 
  EditIcon, 
  DeleteIcon,
  ViewIcon,
  ViewOffIcon
} from '@chakra-ui/icons';
import { FaPlus } from 'react-icons/fa';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiGrid } from 'react-icons/fi';
import api from '../../../config/axios';
import TaskModal from './TaskModal';
import TaskStatsChart from './TaskStatsChart';
import TaskTrendsChart from './TaskTrendsChart';
import DataTable from '../../shared/DataTable';
import TaskCard from '../../shared/TaskCard';
import StatusBadge from '../../shared/StatusBadge';
import { motion, AnimatePresence } from 'framer-motion';

const AdminTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [sortField, setSortField] = useState('title');
  const [sortDirection, setSortDirection] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [users, setUsers] = useState([]);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'card'
  const [selectedTasks, setSelectedTasks] = useState([]);
  const toast = useToast();
  const prefersReducedMotion = usePrefersReducedMotion();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        when: 'beforeChildren',
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
        ease: 'easeOut',
      },
    },
    exit: {
      opacity: 0,
      y: -20,
      transition: {
        duration: 0.2,
        ease: 'easeIn',
      },
    },
  };

  const fetchTasks = async () => {
    try {
      const [tasksResponse, usersResponse] = await Promise.all([
        api.get('/admin/tasks'),
        api.get('/admin/users')
      ]);
      
      const tasksData = tasksResponse.data.data.map(task => ({
        id: task._id,
        title: task.title,
        assignedTo: task.assignedTo?.name || 'Unassigned',
        assignedToId: task.assignedTo?._id || null,
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : 'No due date',
      }));
      
      setTasks(tasksData);
      setUsers(usersResponse.data.data);
    } catch (error) {
      toast({
        title: 'Error loading data',
        description: error.response?.data?.message || 'Failed to fetch data',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [toast]);

  const getStatusColor = (status) => {
    if (!status) return 'gray';
    
    const statusLower = status.toLowerCase().trim();
    console.log('Status:', status, 'Normalized:', statusLower); // Debug log
    
    if (statusLower.includes('complete')) return 'green';
    if (statusLower.includes('progress')) return 'blue';
    if (statusLower.includes('pending')) return 'yellow';
    
    return 'gray';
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

  const handleSort = (field) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredAndSortedTasks = React.useMemo(() => {
    return [...tasks]
      .filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           task.assignedTo.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
        const matchesAssignee = assigneeFilter === 'all' || 
                              (assigneeFilter === 'unassigned' && task.assignedTo === 'Unassigned') ||
                              task.assignedToId === assigneeFilter;
        return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
      })
      .sort((a, b) => {
        const compareValue = a[sortField] > b[sortField] ? 1 : -1;
        return sortDirection === 'asc' ? compareValue : -compareValue;
      });
  }, [tasks, searchTerm, statusFilter, priorityFilter, assigneeFilter, sortField, sortDirection]);
  
  const uniqueStatuses = React.useMemo(() => [...new Set(tasks.map(task => task.status))], [tasks]);
  const uniquePriorities = React.useMemo(() => [...new Set(tasks.map(task => task.priority))], [tasks]);
  
  const tableColumns = [
    {
      key: 'title',
      header: 'Title',
      cellProps: { fontWeight: 'medium' },
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      render: (value) => value === 'Unassigned' 
        ? <Badge colorScheme="gray">Unassigned</Badge> 
        : value
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (value) => <StatusBadge status={value} />
    },
    {
      key: 'status',
      header: 'Status',
      render: (value) => <StatusBadge status={value} />
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (value) => (
        <Text color={isOverdue(value) ? 'red.500' : 'inherit'}>
          {formatDate(value)}
          {isOverdue(value) && <WarningIcon ml={2} color="red.500" />}
        </Text>
      )
    }
  ];
  
  const EmptyTasksState = () => (
    <Box textAlign="center" py={10} px={6}>
      <FiGrid size={40} color="gray.400" style={{ display: 'inline-block' }} />
      <Heading as="h2" size="lg" mt={4} mb={2}>
        No tasks yet
      </Heading>
      <Text color="gray.500" mb={4}>
        Get started by creating your first task
      </Text>
      <Button 
        leftIcon={<FiPlus />} 
        colorScheme="blue" 
        onClick={handleAddClick}
      >
        Create Task
      </Button>
    </Box>
  );

  const NoResultsState = () => (
    <Box textAlign="center" py={10} px={6}>
      <FiSearch size={40} color="gray.400" style={{ display: 'inline-block' }} />
      <Heading as="h2" size="lg" mt={4} mb={2}>
        No tasks found
      </Heading>
      <Text color="gray.500">
        Try adjusting your search or filter criteria
      </Text>
    </Box>
  );

  const handleDeleteTask = async (task) => {
    if (window.confirm(`Are you sure you want to delete the task "${task.title}"?`)) {
      try {
        await api.delete(`/admin/tasks/${task.id}`);
        toast({
          title: 'Task deleted',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        fetchTasks(); // Refresh the task list
      } catch (error) {
        toast({
          title: 'Error deleting task',
          description: error.response?.data?.message || 'Failed to delete task',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      }
    }
  };

  const handleBulkDelete = async () => {
    if (selectedTasks.length === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedTasks.length} tasks?`)) {
      try {
        await api.post('/admin/tasks/bulk-delete', { taskIds: selectedTasks });
        toast({
          title: 'Tasks deleted',
          description: `${selectedTasks.length} tasks were successfully deleted`,
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        setSelectedTasks([]);
        fetchTasks();
      } catch (error) {
        toast({
          title: 'Error deleting tasks',
          description: error.response?.data?.message || 'Failed to delete tasks',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      }
    }
  };

  const handleEditClick = (task) => {
    setCurrentTask(task);
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleAddClick = () => {
    setCurrentTask(null);
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleTaskUpdated = () => {
    fetchTasks();
  };

  const toggleTaskSelection = (taskId) => {
    setSelectedTasks(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const isTaskSelected = (taskId) => selectedTasks.includes(taskId);

  const taskStats = {
    completed: tasks.filter(t => t.status === 'COMPLETED').length,
    inProgress: tasks.filter(t => t.status === 'IN-PROGRESS').length,
    pending: tasks.filter(t => t.status === 'PENDING').length,
    total: tasks.length
  };

  const isOverdue = (dueDate) => {
    if (!dueDate || dueDate === 'No due date') return false;
    const dueDateObject = new Date(dueDate);
    const today = new Date();
    return dueDateObject < today;
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === 'No due date') return 'No due date';
    const dateObject = new Date(dateString);
    return dateObject.toLocaleDateString();
  };

  return (
    <Box p="4">
      <Heading size="lg" mb="6">Tasks</Heading>
      
      {/* Task Statistics Chart */}
      <ScaleFade initialScale={0.95} in={true}>
        <Box mb={8}>
          <TaskStatsChart tasks={tasks} />
          <TaskTrendsChart tasks={tasks} />
        </Box>
      </ScaleFade>
      
      {/* Task Summary Cards */}
      <SimpleGrid columns={{base: 1, md: 3}} spacing={4} mb="6">
        <Card>
          <CardHeader>
            <Heading size="md">Completed</Heading>
          </CardHeader>
          <CardBody>
            <Text fontSize="2xl" fontWeight="bold">
              {taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0}%
            </Text>
            <Progress value={taskStats.completed} max={taskStats.total} size="lg" colorScheme="green" />
          </CardBody>
        </Card>
        
        <Card>
          <CardHeader>
            <Heading size="md">In Progress</Heading>
          </CardHeader>
          <CardBody>
            <Text fontSize="2xl" fontWeight="bold">
              {taskStats.total > 0 ? Math.round((taskStats.inProgress / taskStats.total) * 100) : 0}%
            </Text>
            <Progress value={taskStats.inProgress} max={taskStats.total} size="lg" colorScheme="yellow" />
          </CardBody>
        </Card>
        
        <Card>
          <CardHeader>
            <Heading size="md">Pending</Heading>
          </CardHeader>
          <CardBody>
            <Text fontSize="2xl" fontWeight="bold">
              {taskStats.total > 0 ? Math.round((taskStats.pending / taskStats.total) * 100) : 0}%
            </Text>
            <Progress value={taskStats.pending} max={taskStats.total} size="lg" colorScheme="red" />
          </CardBody>
        </Card>
      </SimpleGrid>

      {/* Search and Filter Bar */}
      <SlideFade in={true} offsetY={-20}>
        <VStack spacing={4} mb={6} align="stretch">
        <HStack spacing={4} flexWrap="wrap">
          <InputGroup maxW="md">
            <InputLeftElement pointerEvents="none">
              <FiSearch color="gray.300" />
            </InputLeftElement>
            <Input 
              placeholder="Search tasks..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
          
          <Select 
            placeholder="Filter by status" 
            width={{base: '100%', md: '200px'}}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            {uniqueStatuses.map(status => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
          
          <Select 
            placeholder="Filter by priority" 
            width={{base: '100%', md: '200px'}}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">All Priorities</option>
            {uniquePriorities.filter(Boolean).map(priority => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </Select>
          
          <Select 
            placeholder="Filter by assignee"
            width={{base: '100%', md: '200px'}}
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
          >
            <option value="all">All Assignees</option>
            <option value="unassigned">Unassigned</option>
            {users.map(user => (
              <option key={user._id} value={user._id}>
                {user.name}
              </option>
            ))}
          </Select>
          
          <ButtonGroup isAttached ml="auto">
            <Button 
              leftIcon={<ViewIcon />} 
              variant={viewMode === 'table' ? 'solid' : 'outline'}
              onClick={() => setViewMode('table')}
            >
              Table
            </Button>
            <Button 
              leftIcon={<FiGrid />} 
              variant={viewMode === 'card' ? 'solid' : 'outline'}
              onClick={() => setViewMode('card')}
            >
              Cards
            </Button>
          </ButtonGroup>
          
          <Button 
            leftIcon={<FiPlus />} 
            colorScheme="blue" 
            onClick={handleAddClick}
          >
            Add Task
          </Button>
          <Button 
            leftIcon={<FiTrash2 />} 
            colorScheme="red" 
            onClick={handleBulkDelete}
            disabled={selectedTasks.length === 0}
          >
            Delete Selected
          </Button>
        </HStack>
        
        <Text color="gray.500" fontSize="sm">
          Showing {filteredAndSortedTasks.length} of {tasks.length} tasks
        </Text>
        </VStack>
      </SlideFade>

      {/* Tasks List */}
      <AnimatePresence mode="wait">
        {tasks.length === 0 ? (
          <Fade in={true}>
            <EmptyTasksState />
          </Fade>
        ) : filteredAndSortedTasks.length === 0 ? (
          <Fade in={true}>
            <NoResultsState />
          </Fade>
        ) : viewMode === 'table' ? (
          <motion.div
            key="table-view"
            initial="hidden"
            animate="visible"
            variants={!prefersReducedMotion ? containerVariants : {}}
          >
            <DataTable
              columns={[
                {
                  key: 'checkbox',
                  header: '',
                  render: (task) => (
                    <Checkbox 
                      isChecked={task?.id ? isTaskSelected(task.id) : false} 
                      onChange={() => task?.id && toggleTaskSelection(task.id)} 
                    />
                  )
                },
                ...tableColumns
              ]}
              data={filteredAndSortedTasks}
              onEdit={handleEditClick}
              emptyState={
                <Box textAlign="center" py={10}>
                  <Text color="gray.500">No tasks match your filters</Text>
                </Box>
              }
            />
          </motion.div>
        ) : (
          <motion.div
            key="card-view"
            initial="hidden"
            animate="visible"
            variants={!prefersReducedMotion ? containerVariants : {}}
            style={{ width: '100%' }}
          >
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
              <AnimatePresence>
                {filteredAndSortedTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    variants={!prefersReducedMotion ? itemVariants : {}}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    layout
                    style={{ width: '100%' }}
                  >
                    <TaskCard
                      task={{
                        ...task,
                        progress: task.status === 'COMPLETED' ? 100 : 
                                 task.status === 'IN-PROGRESS' ? 50 : 0
                      }}
                      onEdit={handleEditClick}
                      onDelete={handleDeleteTask}
                      isSelected={isTaskSelected(task.id)}
                      onSelect={() => toggleTaskSelection(task.id)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </SimpleGrid>
          </motion.div>
        )}
      </AnimatePresence>
      
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onTaskAdded={handleTaskUpdated}
        isEditMode={isEditMode}
        initialData={currentTask}
      />
    </Box>
  );
};

export default AdminTasks;
