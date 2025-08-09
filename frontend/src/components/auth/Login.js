import React, { useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  Text,
  Link as ChakraLink,
  Alert,
  AlertIcon,
  useToast,
  Container,
  InputGroup,
  InputRightElement
} from '@chakra-ui/react';
import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  
  // Auth context
  const { login, error, loading } = useAuth();
  const toast = useToast();

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await login(formData.email, formData.password);
      
      // Show success toast
      toast({
        title: 'Success',
        description: 'Login successful',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      // Log complete error details for debugging
      const errorDetails = {
        message: err.message,
        name: err.name,
        stack: err.stack,
        response: err.response?.data,
        status: err.response?.status,
        statusText: err.response?.statusText,
        config: {
          url: err.config?.url,
          method: err.config?.method,
          data: err.config?.data
        }
      };
      
      console.error('Login error details:', errorDetails);
      
      // Show detailed error in toast
      toast({
        title: 'Login Failed',
        description: (
          <Box>
            <Text mb={2}>{err.message || 'An error occurred during login'}</Text>
            {process.env.NODE_ENV === 'development' && (
              <Text fontSize="sm" color="gray.500" mt={2}>
                {JSON.stringify({
                  status: err.response?.status,
                  statusText: err.response?.statusText,
                  data: err.response?.data
                }, null, 2)}
              </Text>
            )}
          </Box>
        ),
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  return (
    <Box
      w="100%"
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg="gray.50"
    >
      <Box
        w={['90%', '80%', '50%', '40%']}
        maxW="500px"
        p={8}
        borderWidth={1}
        borderRadius={8}
        boxShadow="lg"
        bg="white"
      >
        <VStack spacing={6} align="stretch">
          <Heading textAlign="center" size="xl" color="blue.600">
            Welcome Back
          </Heading>
          
          <Text textAlign="center" color="gray.600">
            Sign in to your account
          </Text>

          {error && (
            <Alert status="error" borderRadius="md">
              <AlertIcon />
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Email</FormLabel>
                <Input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  size="lg"
                  borderRadius="md"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Password</FormLabel>
                <InputGroup>
                  <Input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    size="lg"
                    borderRadius="md"
                  />
                  <InputRightElement width="4.5rem" top="8px">
                    <Button
                      size="sm"
                      onClick={() => setShowPassword(!showPassword)}
                      variant="ghost"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </Button>
                  </InputRightElement>
                </InputGroup>
              </FormControl>
              
              <Button
                type="submit"
                colorScheme="blue"
                size="lg"
                width="full"
                isLoading={loading}
                loadingText="Signing in..."
                borderRadius="md"
                _hover={{
                  transform: 'translateY(-2px)',
                  boxShadow: 'lg',
                }}
                _active={{
                  transform: 'translateY(0)',
                  boxShadow: 'md',
                }}
              >
                Sign In
              </Button>
            </VStack>
          </form>
          
          <Text textAlign="center" mt={4}>
            Don't have an account?{' '}
            <ChakraLink href="/register" color="blue.500">
              Sign up
            </ChakraLink>
          </Text>
        </VStack>
      </Box>
    </Box>
  );
};

export default Login;
