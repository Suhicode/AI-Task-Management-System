import React from 'react';
import { motion } from 'framer-motion';
import { 
  Box, 
  Text, 
  Heading, 
  Badge, 
  Flex, 
  Icon, 
  Tooltip,
  useColorModeValue,
  Progress,
  usePrefersReducedMotion,
  IconButton
} from '@chakra-ui/react';
import { EditIcon, DeleteIcon } from '@chakra-ui/icons';
import { FiClock, FiUser, FiFlag, FiCalendar } from 'react-icons/fi';
import StatusBadge from './StatusBadge';

const MotionBox = motion(Box);

const TaskCard = ({ 
  task, 
  onEdit, 
  onDelete, 
  showActions = true,
  ...props 
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  
  const cardVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.3,
        ease: 'easeOut'
      }
    },
    hover: prefersReducedMotion ? {} : {
      y: -4,
      boxShadow: 'lg',
      transition: {
        duration: 0.2,
        ease: 'easeOut'
      }
    }
  };
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const hoverBorder = useColorModeValue('blue.300', 'blue.500');
  
  const isOverdue = task.dueDate && 
    new Date(task.dueDate) < new Date() && 
    task.status !== 'COMPLETED';

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'red';
      case 'medium': return 'orange';
      case 'low': return 'green';
      default: return 'gray';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <MotionBox
      initial="hidden"
      animate="visible"
      whileHover="hover"
      variants={cardVariants}
      bg={cardBg}
      borderWidth="1px"
      borderRadius="lg"
      p={4}
      borderColor={isOverdue ? 'red.300' : borderColor}
      position="relative"
      cursor="pointer"
      _hover={{
        borderColor: isOverdue ? 'red.400' : hoverBorder,
      }}
      {...props}
    >
      {isOverdue && (
        <Tooltip label="Overdue">
          <Badge 
            colorScheme="red" 
            position="absolute" 
            top={2} 
            right={2}
            borderRadius="full"
            px={2}
          >
            <Icon as={FiClock} mr={1} /> Overdue
          </Badge>
        </Tooltip>
      )}
      
      <Heading size="md" mb={2} pr={isOverdue ? '80px' : 0}>
        {task.title}
      </Heading>
      
      <Text color={useColorModeValue('gray.600', 'gray.300')} mb={3} noOfLines={2}>
        {task.description || 'No description provided'}
      </Text>
      
      <Flex direction="column" gap={2} mt={4}>
        <Flex align="center" gap={2}>
          <Icon as={FiUser} color="gray.500" />
          <Text fontSize="sm" color="gray.500">
            {task.assignedTo || 'Unassigned'}
          </Text>
        </Flex>
        
        <Flex align="center" gap={2}>
          <Icon as={FiFlag} color={getPriorityColor(task.priority)} />
          <Text fontSize="sm" textTransform="capitalize">
            {task.priority || 'No priority'}
          </Text>
        </Flex>
        
        <Flex align="center" gap={2}>
          <Icon as={FiCalendar} color="gray.500" />
          <Text fontSize="sm" color={isOverdue ? 'red.500' : 'inherit'}>
            {formatDate(task.dueDate)}
          </Text>
        </Flex>
      </Flex>
      
      <Flex mt={4} justify="space-between" align="center">
        <StatusBadge status={task.status} />
        
        {showActions && (
          <Flex gap={2}>
            <Tooltip label="Edit task">
              <IconButton
                icon={<EditIcon />}
                size="sm"
                variant="ghost"
                onClick={() => onEdit?.(task)}
                aria-label="Edit task"
              />
            </Tooltip>
            <Tooltip label="Delete task">
              <IconButton
                icon={<DeleteIcon />}
                size="sm"
                variant="ghost"
                colorScheme="red"
                onClick={() => onDelete?.(task)}
                aria-label="Delete task"
              />
            </Tooltip>
          </Flex>
        )}
      </Flex>
      
      {task.progress !== undefined && (
        <Box mt={3}>
          <Text fontSize="xs" color="gray.500" mb={1}>
            Progress: {task.progress}%
          </Text>
          <Progress 
            value={task.progress} 
            size="sm" 
            colorScheme={task.progress === 100 ? 'green' : 'blue'}
            borderRadius="full"
          />
        </Box>
      )}
    </MotionBox>
  );
};

export default TaskCard;
