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
  Box,
  Switch,
  FormHelperText,
  HStack,
  Text
} from '@chakra-ui/react';
import api from '../../../config/axios';

const AddUserModal = ({ isOpen, onClose, onUserAdded, isEditMode = false, initialData = null }) => {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    password: '',
    role: 'user',
    isActive: true
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  // Initialize form with initialData when in edit mode
  useEffect(() => {
    if (isEditMode && initialData) {
      setFormData({
        id: initialData.id || '',
        name: initialData.name || '',
        email: initialData.email || '',
        role: initialData.role || 'user',
        isActive: initialData.isActive !== undefined ? initialData.isActive : true
      });
    } else {
      // Reset form when opening in add mode
      setFormData({
        id: '',
        name: '',
        email: '',
        password: '',
        role: 'user',
        isActive: true
      });
    }
  }, [isEditMode, initialData]);
  
  // Clear email error when email changes
  useEffect(() => {
    if (errors.email && formData.email) {
      setErrors(prev => ({ ...prev, email: '' }));
    }
  }, [errors.email, formData.email]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    
    // Reset previous errors
    setErrors({});
    
    // Validate name
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
      isValid = false;
    }
    
    // Validate email
    if (!formData.email) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
      isValid = false;
    }
    
    // Only validate password for new users
    if (!isEditMode) {
      if (!formData.password) {
        newErrors.password = 'Password is required';
        isValid = false;
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
        isValid = false;
      }
    }
    
    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Client-side validation
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Prepare the data to be sent to the backend
      const userData = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        isActive: Boolean(formData.isActive) // Ensure boolean value
      };
      
      // Only include password for new users
      if (!isEditMode) {
        userData.password = formData.password;
      }
      
      let response;
      if (isEditMode) {
        // Update existing user
        response = await api.put(`/admin/users/${formData.id}`, userData);
      } else {
        // Create new user
        response = await api.post('/admin/users', userData);
      }
      
      toast({
        title: isEditMode ? 'User updated successfully' : 'User created successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      
      onUserAdded(response.data);
      onClose();
      
    } catch (error) {
      console.error('Error creating user:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      
      // Handle duplicate email error
      if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
        setErrors(prev => ({
          ...prev,
          email: 'A user with this email already exists. Please use a different email address.'
        }));
      } else {
        // Show generic error message
        toast({
          title: 'Error creating user',
          description: error.response?.data?.message || 'Failed to create user. Please try again.',
          status: 'error',
          duration: 5000,
          isClosable: true,
          position: 'top-right'
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{isEditMode ? 'Edit User' : 'Add New User'}</ModalHeader>
        <ModalCloseButton />
        <form onSubmit={handleSubmit}>
          <ModalBody pb={6}>
            <VStack spacing={4}>
              <FormControl isInvalid={!!errors.name} isRequired>
                <FormLabel>Full Name</FormLabel>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter full name"
                />
                {errors.name && <Box color="red.500" fontSize="sm">{errors.name}</Box>}
              </FormControl>

              <FormControl isInvalid={!!errors.email} isRequired>
                <FormLabel>Email</FormLabel>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                  isDisabled={isEditMode}
                />
                {errors.email && <Box color="red.500" fontSize="sm">{errors.email}</Box>}
              </FormControl>

              {!isEditMode && (
                <FormControl isInvalid={!!errors.password} isRequired>
                  <FormLabel>Password</FormLabel>
                  <Input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Enter password"
                  />
                  {errors.password && <Box color="red.500" fontSize="sm">{errors.password}</Box>}
                </FormControl>
              )}

              <FormControl>
                <FormLabel>Role</FormLabel>
                <Select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </Select>
              </FormControl>

              {isEditMode && (
                <FormControl as={HStack} alignItems="center" justifyContent="space-between" w="100%">
                  <Box>
                    <FormLabel mb={0}>Account Status</FormLabel>
                    <FormHelperText mt={0}>
                      {formData.isActive ? 'Active' : 'Inactive'}
                    </FormHelperText>
                  </Box>
                  <Switch
                    isChecked={formData.isActive}
                    onChange={(e) => 
                      setFormData(prev => ({ ...prev, isActive: e.target.checked }))
                    }
                    colorScheme="blue"
                    size="lg"
                  />
                </FormControl>
              )}
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose} isDisabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              type="submit"
              isLoading={isSubmitting}
              loadingText={isSubmitting ? 'Saving...' : 'Save'}
            >
              {isEditMode ? 'Update User' : 'Create User'}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};

export default AddUserModal;
