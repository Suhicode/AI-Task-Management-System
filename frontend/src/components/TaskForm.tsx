import * as React from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  useToast,
  VStack,
  FormErrorMessage,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Box,
  FormHelperText,
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from '../config/axios';
import { useQueryClient } from 'react-query';
import type { Task, TaskFormData, TaskStatus, TaskPriority, TaskCategory } from '../types/task';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task | null;
  initialValues?: Partial<Task> | null;
}

const schema = yup.object().shape({
  title: yup.string().required('Title is required'),
  description: yup.string(),
  status: yup
    .string()
    .oneOf(
      ['pending', 'in-progress', 'completed'],
      'Status must be one of: pending, in-progress, completed'
    )
    .required('Status is required'),
  priority: yup
    .string()
    .oneOf(
      ['low', 'medium', 'high'],
      'Priority must be one of: low, medium, high'
    )
    .required('Priority is required'),
  category: yup
    .string()
    .oneOf(
      ['work', 'personal', 'shopping', 'health', 'other'],
      'Category must be one of: work, personal, shopping, health, other'
    )
    .required('Category is required'),
  duration: yup.number().positive('Duration must be a positive number').optional(),
  dueDate: yup.string().optional(),
});

const TaskForm: React.FC<TaskFormProps> = ({ isOpen, onClose, task, initialValues }) => {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const toast = useToast();
  const queryClient = useQueryClient();
  
  const { 
    register, 
    handleSubmit, 
    formState: { errors }, 
    reset: resetForm,
    setValue
  } = useForm<TaskFormData>({
    resolver: yupResolver(schema) as any, // Type assertion to fix yup resolver type
    defaultValues: {
      title: '',
      description: '',
      status: 'pending',
      priority: 'medium',
      category: 'work',
      duration: 60,
      dueDate: ''
    },
  });

  // Reset form when task or initialValues change
  React.useEffect(() => {
    const values: Partial<Task> = task ? { ...task } : {};
    if (initialValues) {
      Object.assign(values, initialValues);
    }
    
    resetForm({
      title: values.title ?? '',
      description: values.description ?? '',
      status: values.status ?? 'pending',
      priority: values.priority ?? 'medium',
      category: values.category ?? 'work',
      duration: values.duration ?? 60,
      dueDate: values.dueDate ? new Date(values.dueDate).toISOString().split('T')[0] : ''
    });
  }, [task, initialValues, resetForm]);

  const onSubmit = async (formData: TaskFormData) => {
    try {
      setIsSubmitting(true);
      
      // Prepare task data with proper types
      const taskData: Partial<Task> = {
        ...formData,
        duration: formData.duration ? Number(formData.duration) : undefined,
        dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : undefined,
      };

      if (task?._id) {
        // Update existing task
        await axios.put(`/tasks/${task._id}`, taskData);
        toast({
          title: 'Task updated',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      } else {
        // Create new task
        await axios.post('/tasks', taskData);
        toast({
          title: 'Task created',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      }

      // Invalidate and refetch tasks
      await queryClient.invalidateQueries('tasks');
      onClose();
    } catch (error: unknown) {
      console.error('Error saving task:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to save task';
      toast({
        title: 'Error',
        description: errorMessage,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay />
      <form onSubmit={handleSubmit(onSubmit)}>
        <ModalContent>
          <ModalHeader>{task ? 'Edit Task' : 'Create New Task'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <VStack spacing={4}>
              <FormControl isInvalid={!!errors.title} isRequired>
                <FormLabel>Title</FormLabel>
                <Input {...register('title')} placeholder="Task title" />
                <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.description}>
                <FormLabel>Description</FormLabel>
                <Textarea {...register('description')} placeholder="Task description" rows={3} />
                <FormErrorMessage>{errors.description?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.status} isRequired>
                <FormLabel>Status</FormLabel>
                <Select {...register('status')}>
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </Select>
                <FormErrorMessage>{errors.status?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.priority} isRequired>
                <FormLabel>Priority</FormLabel>
                <Select {...register('priority')}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </Select>
                <FormErrorMessage>{errors.priority?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.category} isRequired>
                <FormLabel>Category</FormLabel>
                <Select {...register('category')}>
                  <option value="work">Work</option>
                  <option value="personal">Personal</option>
                  <option value="shopping">Shopping</option>
                  <option value="health">Health</option>
                  <option value="other">Other</option>
                </Select>
                <FormErrorMessage>{errors.category?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.duration}>
                <FormLabel>Duration (minutes)</FormLabel>
                <NumberInput min={0} defaultValue={30}>
                  <NumberInputField {...register('duration')} />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
                <FormHelperText>Estimated time to complete the task</FormHelperText>
                <FormErrorMessage>{errors.duration?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.dueDate}>
                <FormLabel>Due Date</FormLabel>
                <Input type="date" {...register('dueDate')} />
                <FormErrorMessage>{errors.dueDate?.message}</FormErrorMessage>
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onClick={onClose} mr={3} type="button">
              Cancel
            </Button>
            <Button
              type="submit"
              colorScheme="blue"
              isLoading={isSubmitting}
              loadingText={task ? 'Updating...' : 'Creating...'}
            >
              {task ? 'Update Task' : 'Create Task'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </form>
    </Modal>
  );
};

export default TaskForm;
