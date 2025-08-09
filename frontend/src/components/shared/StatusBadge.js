import React from 'react';
import { Badge } from '@chakra-ui/react';

const statusColorMap = {
  // Task statuses
  'completed': 'green',
  'in-progress': 'blue',
  'inprogress': 'blue',
  'pending': 'yellow',
  'overdue': 'red',
  'unassigned': 'gray',
  
  // User statuses
  'active': 'green',
  'inactive': 'gray',
  'suspended': 'red',
  
  // Priority levels
  'critical': 'red',
  'high': 'orange',
  'medium': 'blue',
  'low': 'green',
};

const StatusBadge = ({ 
  status, 
  textTransform = 'capitalize',
  ...props 
}) => {
  if (!status) return null;
  
  const statusLower = status.toLowerCase().replace(/[^a-z0-9]/g, '');
  const colorScheme = statusColorMap[statusLower] || 'gray';
  
  return (
    <Badge 
      colorScheme={colorScheme}
      textTransform={textTransform}
      px={2}
      py={1}
      borderRadius="md"
      {...props}
    >
      {status}
    </Badge>
  );
};

export default StatusBadge;
