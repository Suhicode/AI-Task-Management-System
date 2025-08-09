// Status options for tasks
export const statusOptions = [
  { value: 'pending', label: 'Pending', color: 'warning' },
  { value: 'in_progress', label: 'In Progress', color: 'primary' },
  { value: 'completed', label: 'Completed', color: 'success' },
  { value: 'cancelled', label: 'Cancelled', color: 'danger' }
];

// Priority options for tasks
export const priorityOptions = [
  { value: 'high', label: 'High', color: 'danger' },
  { value: 'medium', label: 'Medium', color: 'warning' },
  { value: 'low', label: 'Low', color: 'success' }
];

// Format date to display in the UI
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Get status badge component
export const getStatusBadge = (status) => {
  const statusObj = statusOptions.find(opt => opt.value === status) || 
    { label: status, color: 'secondary' };
  
  return (
    <span className="badge" style={{ backgroundColor: `var(--bs-${statusObj.color})` }}>
      {statusObj.label}
    </span>
  );
};

// Get priority badge component
export const getPriorityBadge = (priority) => {
  const priorityObj = priorityOptions.find(opt => opt.value === priority) || 
    { label: priority, color: 'secondary' };
  
  return (
    <span className="badge" style={{ backgroundColor: `var(--bs-${priorityObj.color})` }}>
      {priorityObj.label}
    </span>
  );
};

// Format task data for form submission
export const formatTaskForSubmit = (formData) => {
  const taskData = {
    title: formData.get('title'),
    description: formData.get('description') || '',
    status: formData.get('status'),
    priority: formData.get('priority'),
    category: formData.get('category') || 'general',
    assignedTo: formData.get('assignedTo') || null,
    dueDate: formData.get('dueDate') || null,
    estimatedDuration: Number.parseInt(formData.get('estimatedDuration') || '0', 10)
  };

  // Remove empty fields
  for (const [key, value] of Object.entries(taskData)) {
    if (value === null || value === undefined || value === '') {
      delete taskData[key];
    }
  }

  return taskData;
};

// Validate task form data
export const validateTaskForm = (formData) => {
  const errors = {};
  
  if (!formData.get('title')?.trim()) {
    errors.title = 'Title is required';
  }
  
  if (formData.get('dueDate')) {
    const dueDate = new Date(formData.get('dueDate'));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (dueDate < today) {
      errors.dueDate = 'Due date cannot be in the past';
    }
  }
  
  return Object.keys(errors).length === 0 ? null : errors;
};
