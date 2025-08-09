import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Heading,
  FormControl,
  FormLabel,
  Input,
  Button,
  VStack,
  useToast,
  Switch,
  FormHelperText,
  useColorMode,
  Text,
  Avatar,
  HStack,
  Select,
  useDisclosure,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  AlertDialogCloseButton,
  Spinner,
  AvatarBadge,
  Icon,
  InputGroup,
  InputLeftElement,
} from '@chakra-ui/react';
import { FiUpload, FiTrash2, FiUser, FiMail, FiSave } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import axios from '../config/axios';
import type { AxiosResponse } from 'axios';

interface UserPreferences {
  darkMode: boolean;
  notifications: boolean;
  language: string;
  timezone: string;
}

interface UserProfile {
  _id?: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: UserPreferences;
}

// Sample data for dropdowns
const timezones = [
  'UTC-12:00', 'UTC-11:00', 'UTC-10:00', 'UTC-09:00', 'UTC-08:00',
  'UTC-07:00', 'UTC-06:00', 'UTC-05:00', 'UTC-04:00', 'UTC-03:00',
  'UTC-02:00', 'UTC-01:00', 'UTC±00:00', 'UTC+01:00', 'UTC+02:00',
  'UTC+03:00', 'UTC+04:00', 'UTC+05:00', 'UTC+05:30', 'UTC+06:00',
  'UTC+07:00', 'UTC+08:00', 'UTC+09:00', 'UTC+10:00', 'UTC+11:00',
  'UTC+12:00', 'UTC+13:00', 'UTC+14:00'
];

const languages = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
  { value: 'zh', label: '中文' },
  { value: 'ja', label: '日本語' },
];

const Settings = () => {
  const { colorMode, toggleColorMode } = useColorMode();
  const { user, token, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  
  // State management
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Delete account dialog state
  const { isOpen: isDeleteDialogOpen, onOpen: onDeleteDialogOpen, onClose: onDeleteDialogClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Profile state
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    preferences: {
      darkMode: colorMode === 'dark',
      notifications: true,
      language: 'en',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });

  // Load user profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get<UserProfile>('/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        // Ensure we have valid initial values
        const userData = response.data || {};
        setProfile({
          name: userData.name || '',
          email: userData.email || '',
          avatar: userData.avatar || '',
          preferences: {
            darkMode: userData.preferences?.darkMode ?? colorMode === 'dark',
            notifications: userData.preferences?.notifications ?? true,
            language: userData.preferences?.language || 'en',
            timezone: userData.preferences?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
        });
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast({
          title: 'Error',
          description: 'Failed to load profile. Please refresh the page.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchProfile();
    } else {
      setIsLoading(false);
      // Redirect to login if no token
      navigate('/login');
    }
  }, [colorMode, toast, token, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePreferenceChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    
    setProfile(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [name]: type === 'checkbox' ? checked : value,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast({
        title: 'Authentication required',
        description: 'Please log in to update your profile',
        status: 'warning',
        duration: 5000,
        isClosable: true,
      });
      navigate('/login');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const response = await axios.put<UserProfile>(
        '/auth/me',
        {
          name: profile.name,
          email: profile.email,
          preferences: profile.preferences
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      toast({
        title: 'Profile updated',
        description: 'Your profile has been updated successfully.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
    } catch (err: unknown) {
      console.error('Error updating profile:', err);
      
      // Type guard for Axios error
      const errorMessage = (() => {
        if (err && typeof err === 'object' && 'response' in err) {
          const axiosError = err as { response?: { status?: number; data?: { message?: string } } };
          if (axiosError.response?.data?.message) {
            return axiosError.response.data.message;
          }
          // Handle specific status codes
          if (axiosError.response?.status === 401) {
            logout();
            navigate('/login');
            return 'Session expired. Please log in again.';
          }
        }
        return 'Failed to update profile. Please try again.';
      })();
      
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

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const response = await axios.post<{ avatar: string }>('/api/users/me/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`,
        },
      });

      setProfile(prev => ({
        ...prev,
        avatar: response.data.avatar,
      }));

      toast({
        title: 'Avatar updated',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast({
        title: 'Error uploading avatar',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handlePreferencesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await axios.put<UserProfile>('/api/users/me/preferences', profile.preferences, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      toast({
        title: 'Preferences updated',
        description: 'Your preferences have been updated successfully.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Error updating preferences:', error);
      toast({
        title: 'Error',
        description: 'Failed to update preferences. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setIsDeleting(true);
      await axios.delete('/api/users/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      toast({
        title: 'Account deleted',
        description: 'Your account has been successfully deleted.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      
      // Logout and redirect to home page
      logout();
    } catch (error) {
      console.error('Error deleting account:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete account. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsDeleting(false);
      onDeleteDialogClose();
    }
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minH="60vh">
        <Spinner size="xl" />
      </Box>
    );
  }

  return (
    <Box p={6} maxW="container.lg" mx="auto">
      <Heading as="h1" size="xl" mb={8}>
        Settings
      </Heading>

      {/* Profile Section */}
      <Box bg="white" p={6} borderRadius="lg" boxShadow="sm" mb={6}>
        <Heading as="h2" size="lg" mb={6}>
          Profile
        </Heading>
        <form onSubmit={handleSubmit}>
          <VStack spacing={6} align="stretch">
            <FormControl>
              <FormLabel>Profile Picture</FormLabel>
              <HStack spacing={4}>
                <Avatar size="xl" name={profile.name} src={profile.avatar}>
                  <AvatarBadge
                    as="label"
                    boxSize="1.25em"
                    bg="blue.500"
                    borderColor="white"
                    borderWidth={2}
                    cursor="pointer"
                  >
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      display="none"
                    />
                    <Icon as={FiUpload} color="white" boxSize={3} />
                  </AvatarBadge>
                </Avatar>
                <Button
                  as="label"
                  leftIcon={<FiUpload />}
                  variant="outline"
                  cursor="pointer"
                >
                  Change Avatar
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    display="none"
                  />
                </Button>
              </HStack>
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Name</FormLabel>
              <InputGroup>
                <InputLeftElement pointerEvents="none">
                  <Icon as={FiUser} color="gray.400" />
                </InputLeftElement>
                <Input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleInputChange}
                  placeholder="Your name"
                />
              </InputGroup>
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Email</FormLabel>
              <InputGroup>
                <InputLeftElement pointerEvents="none">
                  <Icon as={FiMail} color="gray.400" />
                </InputLeftElement>
                <Input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleInputChange}
                  placeholder="your.email@example.com"
                />
              </InputGroup>
            </FormControl>

            <Box>
              <Button
                type="submit"
                colorScheme="blue"
                leftIcon={<FiSave />}
                isLoading={isSubmitting}
                loadingText="Saving..."
              >
                Save Changes
              </Button>
            </Box>
          </VStack>
        </form>
      </Box>

      {/* Preferences Section */}
      <Box bg="white" p={6} borderRadius="lg" boxShadow="sm" mb={6}>
        <Heading as="h2" size="lg" mb={6}>
          Preferences
        </Heading>
        <form onSubmit={handlePreferencesSubmit}>
          <VStack spacing={6} align="stretch">
            <FormControl display="flex" alignItems="center">
              <FormLabel htmlFor="darkMode" mb="0">
                Dark Mode
              </FormLabel>
              <Switch
                id="darkMode"
                name="darkMode"
                isChecked={profile.preferences.darkMode}
                onChange={handlePreferenceChange}
                colorScheme="blue"
              />
            </FormControl>

            <FormControl display="flex" alignItems="center">
              <FormLabel htmlFor="notifications" mb="0">
                Email Notifications
              </FormLabel>
              <Switch
                id="notifications"
                name="notifications"
                isChecked={profile.preferences.notifications}
                onChange={handlePreferenceChange}
                colorScheme="blue"
              />
              <FormHelperText ml={4}>
                {profile.preferences.notifications
                  ? 'You will receive email notifications'
                  : 'You will not receive email notifications'}
              </FormHelperText>
            </FormControl>

            <FormControl>
              <FormLabel>Language</FormLabel>
              <Select
                name="language"
                value={profile.preferences.language}
                onChange={handlePreferenceChange}
                placeholder="Select language"
              >
                {languages.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel>Timezone</FormLabel>
              <Select
                name="timezone"
                value={profile.preferences.timezone}
                onChange={handlePreferenceChange}
                placeholder="Select timezone"
              >
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </Select>
            </FormControl>

            <Box>
              <Button
                type="submit"
                colorScheme="blue"
                leftIcon={<FiSave />}
                isLoading={isSubmitting}
                loadingText="Saving..."
              >
                Save Preferences
              </Button>
            </Box>
          </VStack>
        </form>
      </Box>

      {/* Danger Zone */}
      <Box bg="red.50" p={6} borderRadius="lg" borderWidth="1px" borderColor="red.200">
        <Heading as="h2" size="lg" mb={6} color="red.700">
          Danger Zone
        </Heading>
        <VStack spacing={4} align="stretch">
          <Box>
            <Text mb={2} color="red.700">
              Once you delete your account, there is no going back. Please be certain.
            </Text>
            <Button
              leftIcon={<FiTrash2 />}
              colorScheme="red"
              variant="outline"
              onClick={onDeleteDialogOpen}
            >
              Delete Account
            </Button>
          </Box>
        </VStack>
      </Box>

      {/* Delete Account Confirmation Dialog */}
      <AlertDialog
        isOpen={isDeleteDialogOpen}
        leastDestructiveRef={cancelRef}
        onClose={onDeleteDialogClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Delete Account
            </AlertDialogHeader>
            <AlertDialogCloseButton />
            <AlertDialogBody>
              <Text>Are you sure you want to delete your account?</Text>
              <Text mt={2} color="red.500" fontWeight="medium">
                This action cannot be undone and all your data will be permanently removed.
              </Text>
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button
                ref={cancelRef}
                onClick={onDeleteDialogClose}
                isDisabled={isDeleting}
                variant="outline"
              >
                Cancel
              </Button>
              <Button
                colorScheme="red"
                onClick={handleDeleteAccount}
                ml={3}
                isLoading={isDeleting}
                loadingText="Deleting..."
              >
                Delete Account
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
};

export default Settings;
