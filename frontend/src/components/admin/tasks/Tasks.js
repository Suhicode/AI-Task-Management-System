import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Container, 
  Button, 
  Form, 
  Row, 
  Col, 
  Spinner, 
  Alert, 
  Badge,
  Modal,
  InputGroup,
  FormControl,
  Pagination,
  Card,
  Stack
} from 'react-bootstrap'; // Added Stack component
import { 
  FaPlus, 
  FaSearch, 
  FaSync
} from 'react-icons/fa';
import { format } from 'date-fns';
import api from '../../../config/axios';

import TaskDetailsModal from './TaskDetailsModal';
import VirtualizedTaskTable from './VirtualizedTaskTable';
import { 
  statusOptions, 
  priorityOptions
} from '../../../utils/taskUtils';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedTasks, setSelectedTasks] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    assignedTo: '',
    search: '',
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });
  const [totalPages, setTotalPages] = useState(1);
  const searchTimeout = useRef(null);
  
  // Clear success message after 5 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);
  
  // Clear error after 10 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 10000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Fetch tasks with filters, sorting, and pagination
  const fetchTasks = useCallback(async () => {
    const controller = new AbortController();
    let isMounted = true;

    try {
      setLoading(true);
      setError('');
      
      // Build query parameters with filters
      const queryParams = new URLSearchParams({
        page: filters.page,
        limit: filters.limit,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.assignedTo && { assignedTo: filters.assignedTo }),
        ...(filters.search && { search: filters.search })
      });

      const res = await api.get(`/admin/tasks?${queryParams}`, {
        signal: controller.signal
      });

      if (isMounted) {
        if (res.data?.success) {
          setTasks(res.data.data || []);
          setTotalTasks(res.data.total || 0);
          setTotalPages(Math.ceil((res.data.total || 0) / filters.limit));
          setSelectedTasks([]);
          setSelectAll(false);
        } else {
          throw new Error(res.data?.message || 'Failed to fetch tasks');
        }
      }
    } catch (err) {
      if (isMounted && err.name !== 'CanceledError') {
        const errorMessage = err.response?.data?.message || 'Failed to fetch tasks';
        setError(errorMessage);
        console.error('Error fetching tasks:', err);
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [filters]);

  // Fetch users for assignee dropdown with error handling and loading states
  const fetchUsers = useCallback(async () => {
    const controller = new AbortController();
    let isMounted = true;

    try {
      const res = await api.get('/admin/users', {
        signal: controller.signal,
        params: { 
          limit: 100, // Fetch more users if needed
          select: 'name email role',
          status: 'active'
        }
      });
      
      if (isMounted) {
        setUsers(res.data?.data || []);
      }
    } catch (err) {
      if (isMounted && err.name !== 'CanceledError') {
        const errorMessage = err.response?.data?.message || 'Failed to fetch users';
        console.error('Error fetching users:', errorMessage);
        // Don't show error to user here as it's not critical
      }
    }

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  // Initial data fetch
  useEffect(() => {
    const init = async () => {
      try {
        await Promise.all([fetchTasks(), fetchUsers()]);
      } catch (err) {
        console.error('Error during initial data fetch:', err);
      }
    };
    
    init();
  }, [fetchTasks, fetchUsers]);
  
  // Debounced search and filter changes
  useEffect(() => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }
    
    // Don't trigger fetch on initial render
    const isInitialRender = !searchTimeout.current && tasks.length === 0;
    
    if (!isInitialRender) {
      searchTimeout.current = setTimeout(() => {
        fetchTasks();
      }, 500);
    } else {
      searchTimeout.current = { current: true }; // Mark as not initial render
    }
    
    return () => {
      if (searchTimeout.current && searchTimeout.current !== true) {
        clearTimeout(searchTimeout.current);
      }
    };
  }, [fetchTasks, tasks.length]);

  // Loading state component
  const renderLoading = () => (
    <div className="d-flex justify-content-center align-items-center">
      <Spinner animation="border" role="status">
        <span className="visually-hidden">Loading...</span>
      </Spinner>
    </div>
  );

  // View task details
  const handleViewTask = (task) => {
    setCurrentTask(task);
    setShowTaskDetails(true);
  };

  // Edit task
  const handleEditTask = (task) => {
    setCurrentTask(task);
    setShowModal(true);
  };

  // Delete task
  const handleDeleteClick = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        setLoading(true);
        await api.delete(`/admin/tasks/${id}`);
        await fetchTasks();
        setSuccess('Task deleted successfully');
      } catch (err) {
        const errorMessage = err.response?.data?.message || 'Failed to delete task';
        setError(errorMessage);
        console.error('Error deleting task:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  // Toggle task details modal
  const [showTaskDetails, setShowTaskDetails] = useState(false);

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value, page: 1 }));
  };

  // Handle search form submission
  const handleSearch = (e) => {
    e.preventDefault();
    const searchValue = e.target.search?.value || '';
    setFilters(prev => ({ ...prev, search: searchValue, page: 1 }));
  };

  // Handle pagination
  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError('');
      
      const formData = new FormData(e.target);
      const taskData = {
        title: formData.get('title'),
        description: formData.get('description'),
        status: formData.get('status'),
        priority: formData.get('priority'),
        category: formData.get('category') || 'general',
        dueDate: formData.get('dueDate'),
        assignedTo: formData.get('assignedTo'),
        estimatedDuration: Number.parseInt(formData.get('estimatedDuration') || '0', 10)
      };
      
      if (currentTask) {
        // Update existing task
        await api.put(`/admin/tasks/${currentTask._id}`, taskData);
      } else {
        // Create new task
        await api.post('/admin/tasks', taskData);
      }
      
      setShowModal(false);
      // Reset to first page to show the updated task
      setFilters(prev => ({ ...prev, page: 1 }));
      fetchTasks();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to save task';
      setError(errorMessage);
      console.error('Error saving task:', err);
    } finally {
      setLoading(false);
    }
  };

  // Render assigned user
  const renderAssignedUser = (assignedTo) => {
    if (!assignedTo) return 'Unassigned';
    const user = users.find(u => u._id === assignedTo);
    return user ? (
      <output className="d-inline-flex align-items-center" aria-label={`Assigned to ${user.name}`}>
        <Badge as="span" bg="info" className="me-2">
          {user.name.charAt(0).toUpperCase()}
        </Badge>
        <span>{user.name}</span>
      </output>
    ) : 'User not found';
  };

  // Render task status badge
  const renderStatusBadge = (status) => {
    const variants = {
      'not-started': 'secondary',
      'in-progress': 'primary',
      'in-review': 'warning',
      'completed': 'success',
      'overdue': 'danger'
    };
    
    const statusText = status.replace('-', ' ');
    
    return (
      <span className="d-inline-flex align-items-center">
        <Badge 
          as="span" 
          bg={variants[status] || 'secondary'} 
          className="text-capitalize"
          aria-label={`Status: ${statusText}`}
        >
          {statusText}
        </Badge>
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const variants = {
      high: 'danger',
      medium: 'warning',
      low: 'success'
    };
    const priorityText = priority.charAt(0).toUpperCase() + priority.slice(1);
    return (
      <Badge 
        as="span" 
        bg={variants[priority] || 'secondary'}
        aria-label={`Priority: ${priorityText}`}
      >
        {priorityText}
      </Badge>
    );
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'warning',
      in_progress: 'primary',
      completed: 'success',
      cancelled: 'danger'
    };
    const statusText = status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    return (
      <Badge 
        bg={variants[status] || 'secondary'}
        aria-label={`Status: ${statusText}`}
      >
        {statusText}
      </Badge>
    );
  };

  // Render tasks table with virtualization
  const renderTasksTable = () => {
    if (loading && tasks.length === 0) {
      return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading tasks...</span>
          </Spinner>
        </div>
      );
    }

    return (
      <div className="mt-3">
        <VirtualizedTaskTable
          tasks={tasks}
          onView={handleViewTask}
          onEdit={handleEditTask}
          onDelete={handleDeleteClick}
          selectedTasks={selectedTasks}
          onSelectTask={handleSelectTask}
          onSelectAll={handleSelectAll}
          selectAll={selectAll}
        />
        
        {!loading && tasks.length === 0 && (
          <Card className="mt-3">
            <Card.Body className="text-center text-muted p-5">
              <h5>No tasks found</h5>
              <p className="mb-0">Create a new task to get started</p>
            </Card.Body>
          </Card>
        )}
        
        {totalPages > 1 && (
          <div className="d-flex justify-content-center mt-3">
            <Pagination>
              <Pagination.First 
                onClick={() => handlePageChange(1)} 
                disabled={filters.page === 1} 
              />
              <Pagination.Prev 
                onClick={() => handlePageChange(filters.page - 1)} 
                disabled={filters.page === 1} 
              />
              
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (filters.page <= 3) {
                  pageNum = i + 1;
                } else if (filters.page >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = filters.page - 2 + i;
                }
                
                return (
                  <Pagination.Item 
                    key={pageNum} 
                    active={pageNum === filters.page}
                    onClick={() => handlePageChange(pageNum)}
                  >
                    {pageNum}
                  </Pagination.Item>
                );
              })}
              
              <Pagination.Next 
                onClick={() => handlePageChange(filters.page + 1)} 
                disabled={filters.page === totalPages} 
              />
              <Pagination.Last 
                onClick={() => handlePageChange(totalPages)} 
                disabled={filters.page === totalPages} 
              />
            </Pagination>
          </div>
        )}
      </div>
    );
  };

  // Render filter and search controls
  const renderFilters = () => (
    <Card className="mb-4" role="search" aria-label="Task filters">
      <Card.Body>
        <Form onSubmit={handleSearch}>
          <Row className="g-3">
            <Col md={4}>
              <Form.Group controlId="taskSearch" className="mb-3">
                <Form.Label className="visually-hidden">Search tasks</Form.Label>
                <InputGroup>
                  <FormControl
                    as="input"
                    type="search"
                    name="search"
                    id="searchTasksInput"
                    placeholder="Search tasks..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    aria-label="Search tasks by title, description, or assignee"
                    aria-describedby="searchTasksHelp"
                    autoComplete="off"
                    role="searchbox"
                    aria-autocomplete="list"
                  />
                  <Button 
                    variant="outline-secondary" 
                    type="submit"
                    id="searchTasksButton"
                    aria-label="Search tasks"
                  >
                    <FaSearch aria-hidden="true" />
                    <span className="visually-hidden">Search</span>
                  </Button>
                </InputGroup>
                <Form.Text id="searchTasksHelp" className="text-muted">
                  Search by task title or description
                </Form.Text>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group controlId="statusFilter">
                <Form.Label className="visually-hidden">Filter by status</Form.Label>
                <Form.Select 
                  name="status" 
                  value={filters.status || ''}
                  onChange={handleFilterChange}
                  aria-label="Filter by status"
                >
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group controlId="priorityFilter">
                <Form.Label className="visually-hidden">Filter by priority</Form.Label>
                <Form.Select 
                  name="priority" 
                  value={filters.priority || ''}
                  onChange={handleFilterChange}
                  aria-label="Filter by priority"
                >
                  <option value="">All Priorities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group controlId="assigneeFilter">
                <Form.Label className="visually-hidden">Filter by assignee</Form.Label>
                <Form.Select 
                  name="assignedTo" 
                  value={filters.assignedTo || ''}
                  onChange={handleFilterChange}
                  aria-label="Filter by assignee"
                >
                  <option value="">All Users</option>
                  {users.map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name || user.email}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Button 
                variant="outline-secondary" 
                className="w-100"
                onClick={() => setFilters(prev => ({
                  ...prev,
                  status: '',
                  priority: '',
                  assignedTo: '',
                  search: '',
                  page: 1
                }))}
                type="button"
              >
                <FaSync className="me-2" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            </Col>
          </Row>
        </Form>
      </Card.Body>
    </Card>
  );

  return (
    <Container fluid className="py-4">
      <Stack gap={3}>
        <div className="d-flex justify-content-between align-items-center">
          <h1 className="mb-0">Task Management</h1>
          <Button 
            variant="primary" 
            onClick={() => {
              setCurrentTask(null);
              setShowModal(true);
            }}
          >
            <FaPlus className="me-2" /> Create Task
          </Button>
        </div>
        
        {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
        {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}
        
        <Card>
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0">Task List</h5>
          </Card.Header>
          <Card.Body>
            {renderFilters()}
            {renderTasksTable()}
          </Card.Body>
        </Card>
      </Stack>
      
      {/* Task Details Modal */}
      <TaskDetailsModal
        show={showTaskDetails}
        onHide={() => setShowTaskDetails(false)}
        task={currentTask}
      />
      
      {/* Create/Edit Task Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title as="h5" className="fw-bold">
            {currentTask ? 'Edit Task' : 'Create New Task'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body className="pt-0">
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control 
                type="text" 
                name="title" 
                value={currentTask?.title || ''}
                onChange={(e) => setCurrentTask({...currentTask, title: e.target.value})}
                required 
                placeholder="Enter task title"
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select 
                    name="status"
                    value={currentTask?.status || ''}
                    onChange={(e) => setCurrentTask({...currentTask, status: e.target.value})}
                    required
                  >
                    <option value="">Select status</option>
                    {statusOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Priority</Form.Label>
                  <Form.Select 
                    name="priority"
                    value={currentTask?.priority || ''}
                    onChange={(e) => setCurrentTask({...currentTask, priority: e.target.value})}
                    required
                  >
                    <option value="">Select priority</option>
                    {priorityOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3} 
                name="description"
                value={currentTask?.description || ''}
                onChange={(e) => setCurrentTask({...currentTask, description: e.target.value})}
                placeholder="Enter task description"
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Due Date</Form.Label>
                  <Form.Control 
                    type="date" 
                    name="dueDate"
                    value={currentTask?.dueDate ? new Date(currentTask.dueDate).toISOString().split('T')[0] : ''}
                    onChange={(e) => setCurrentTask({...currentTask, dueDate: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Assigned To</Form.Label>
                  <Form.Select 
                    name="assignedTo"
                    value={currentTask?.assignedTo?._id || ''}
                    onChange={(e) => setCurrentTask({...currentTask, assignedTo: e.target.value})}
                  >
                    <option value="">Unassigned</option>
                    {users.map(user => (
                      <option key={user._id} value={user._id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="outline-secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner as="span" size="sm" animation="border" role="status" aria-hidden="true" />
                  <span className="ms-2">Saving...</span>
                </>
              ) : 'Save Task'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Task Details Modal */}
      <TaskDetailsModal 
        task={currentTask} 
        show={showTaskDetails} 
        onHide={() => setShowTaskDetails(false)}
        loading={loading}
      />
    </Container>
  );
};

export default Tasks;
