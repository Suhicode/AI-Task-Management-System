import React, { useState, useEffect } from 'react';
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
  Select,
  useToast,
  VStack,
  Switch,
  Textarea,
} from '@chakra-ui/react';
import api from '../../../config/axios';

const TaskModal = ({ 
  isOpen, 
  onClose, 
  onTaskAdded, 
  isEditMode = false, 
  initialData = null 
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'medium',
    dueDate: '',
    status: 'pending'
  });
  const [users, setUsers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const toast = useToast();

  // Fetch users when modal opens
  useEffect(() => {
    if (isOpen) {
      const fetchUsers = async () => {
        try {
          setIsLoadingUsers(true);
          const response = await api.get('/admin/users');
          setUsers(response.data.data || []);
        } catch (error) {
          toast({
            title: 'Error loading users',
            description: error.response?.data?.message || 'Failed to load users',
            status: 'error',
            duration: 5000,
            isClosable: true,
          });
        } finally {
          setIsLoadingUsers(false);
        }
      };
      
      fetchUsers();
    }
  }, [isOpen, toast]);

  // Initialize form with initialData when in edit mode
  useEffect(() => {
    if (isEditMode && initialData) {
      setFormData({
        title: initialData.title,
        description: initialData.description || '',
        assignedTo: initialData.assignedToId || '', // Use assignedToId from task data
        priority: initialData.priority || 'medium',
        dueDate: initialData.dueDate || '',
        status: initialData.status || 'pending'
      });
    } else {
      // Reset form when opening in add mode
      setFormData({
        title: '',
        description: '',
        assignedTo: '',
        priority: 'medium',
        dueDate: '',
        status: 'pending'
      });
    }
  }, [isEditMode, initialData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Prepare form data, ensuring required fields are present
    const submitData = {
      title: formData.title,
      description: formData.description || '',
      status: formData.status,
      priority: formData.priority,
      dueDate: formData.dueDate || undefined,
      assignedTo: formData.assignedTo || undefined
    };
    
    console.log('Task submission data:', {
      isEditMode,
      taskId: initialData?.id,
      formData,
      submitData
    });
    
    try {
      if (isEditMode) {
        if (!initialData?.id) {
          console.error('No task ID provided for edit');
          throw new Error('No task ID provided for edit');
        }
        console.log('Updating task with ID:', initialData.id);
        const response = await api.put(`/admin/tasks/${initialData.id}`, submitData);
        console.log('Task update response:', response.data);
        toast({
          title: 'Task updated',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      } else {
        const response = await api.post('/admin/tasks', submitData);
        console.log('Task creation response:', response.data);
        toast({
          title: 'Task created',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      }
      onTaskAdded();
      onClose();
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to save task',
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
      <ModalContent>
        <ModalHeader>{isEditMode ? 'Edit Task' : 'Create Task'}</ModalHeader>
        <ModalCloseButton />
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Title</FormLabel>
                <Input 
                  name="title" 
                  value={formData.title} 
                  onChange={handleInputChange} 
                />
              </FormControl>
              
              <FormControl>
                <FormLabel>Description</FormLabel>
                <Textarea 
                  name="description" 
                  value={formData.description} 
                  onChange={handleInputChange} 
                />
              </FormControl>
              
              <FormControl>
                <FormLabel>Assigned To</FormLabel>
                <Select 
                  name="assignedTo" 
                  value={formData.assignedTo} 
                  onChange={handleInputChange}
                  isDisabled={isLoadingUsers}
                  placeholder={isLoadingUsers ? 'Loading users...' : 'Select user'}
                >
                  <option value="">Unassigned</option>
                  {users.map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.role})
                    </option>
                  ))}
                </Select>
              </FormControl>
              
              <FormControl>
                <FormLabel>Priority</FormLabel>
                <Select 
                  name="priority" 
                  value={formData.priority} 
                  onChange={handleInputChange}
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </Select>
              </FormControl>
              
              <FormControl>
                <FormLabel>Status</FormLabel>
                <Select 
                  name="status" 
                  value={formData.status} 
                  onChange={handleInputChange}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </Select>
              </FormControl>
              
              <FormControl>
                <FormLabel>Due Date</FormLabel>
                <Input 
                  type="date" 
                  name="dueDate" 
                  value={formData.dueDate} 
                  onChange={handleInputChange} 
                />
              </FormControl>
            </VStack>
          </ModalBody>
          
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button 
              colorScheme="blue" 
              type="submit"
              isLoading={isSubmitting}
            >
              {isEditMode ? 'Update' : 'Create'}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};

export default TaskModal;
