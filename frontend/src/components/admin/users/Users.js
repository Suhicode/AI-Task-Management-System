import React, { useState, useEffect, useCallback } from 'react';
import { 
  Container, 
  Table, 
  Button, 
  Form, 
  Row, 
  Col, 
  Spinner, 
  Alert, 
  Modal,
  InputGroup,
  FormControl,
  Pagination,
  Badge
} from 'react-bootstrap';
import { FaEdit, FaTrash, FaPlus, FaSearch } from 'react-icons/fa';
import api from '../../../config/axios';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    page: 1,
    limit: 10
  });
  const [totalPages, setTotalPages] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    isActive: true
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Fetch users when filters change
  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError('');
        
        const queryParams = new URLSearchParams({
          page: filters.page,
          limit: filters.limit,
          ...(filters.search && { search: filters.search }),
          ...(filters.role && { role: filters.role })
        });

        console.log('Fetching users with params:', {
          page: filters.page,
          limit: filters.limit,
          search: filters.search,
          role: filters.role
        });

        const startTime = Date.now();
        const res = await api.get(`/admin/users?${queryParams}`, {
          signal: controller.signal
        });
        
        console.log(`API Response received in ${Date.now() - startTime}ms`, {
          status: res.status,
          data: res.data,
          headers: res.headers
        });
        
        if (isMounted) {
          if (res.data?.success) {
            console.log('Users API Response Data:', {
              success: res.data.success,
              count: res.data.data?.length || 0,
              total: res.data.total,
              page: filters.page,
              pages: Math.ceil((res.data.total || 0) / filters.limit)
            });
            
            if (res.data.data) {
              console.log('First user in response (if any):', res.data.data[0]);
            }
            
            setUsers(res.data.data || []);
            setTotalPages(Math.ceil((res.data.total || 0) / filters.limit));
          } else {
            console.error('API Response indicates failure:', res.data);
            throw new Error(res.data?.message || 'Failed to fetch users');
          }
        }
      } catch (err) {
        if (isMounted && err.name !== 'CanceledError') {
          setError('Failed to fetch users');
          console.error('Error fetching users:', err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value, page: 1 }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const searchValue = e.target.search.value;
    setFilters(prev => ({ ...prev, search: searchValue, page: 1 }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo(0, 0);
  };

  const handleEdit = (user) => {
    setCurrentUser(user);
    setFormData({
      name: user.name || '',
      email: user.email,
      password: '',
      role: user.role || 'user',
      isActive: user.isActive !== undefined ? user.isActive : true
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await api.delete(`/admin/users/${id}`);
        setFilters(prev => ({ ...prev, page: 1 }));
      } catch (err) {
        console.error('Error deleting user:', err);
        setError(err.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }
    if (!currentUser && !formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password && formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    if (!formData.role) {
      errors.role = 'Role is required';
    }
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    setSubmitting(true);
    setError('');
    
    try {
      if (currentUser) {
        // Update existing user
        const { password, ...updateData } = formData;
        const payload = { ...updateData };
        
        // Only include password if it was changed
        if (password) {
          payload.password = password;
        }
        
        await api.put(`/admin/users/${currentUser._id}`, payload);
      } else {
        // Create new user
        await api.post('/admin/users', formData);
      }
      
      setShowModal(false);
      // Reset filters to page 1 to show the updated list
      setFilters(prev => ({ ...prev, page: 1 }));
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'user',
        isActive: true
      });
      setFormErrors({});
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'An error occurred';
      setError(errorMessage);
      console.error('Error saving user:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddNew = () => {
    setCurrentUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'user',
      isActive: true
    });
    setFormErrors({});
    setShowModal(true);
  };

  // Render user status badge
  const renderStatusBadge = (isActive) => (
    <span className="d-inline-flex align-items-center">
      <Badge 
        as="span"
        bg={isActive ? 'success' : 'secondary'} 
        className="text-uppercase"
      >
        {isActive ? 'Active' : 'Inactive'}
      </Badge>
    </span>
  );
  
  // Render user role badge
  const renderRoleBadge = (role) => (
    <span className="d-inline-flex align-items-center">
      <Badge 
        as="span"
        bg={role === 'admin' ? 'primary' : 'info'} 
        className="text-uppercase"
      >
        {role}
      </Badge>
    </span>
  );

  if (loading && users.length === 0) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>User Management</h2>
        <Button variant="primary" onClick={handleAddNew}>
          <FaPlus className="me-1" /> Add User
        </Button>
      </div>

      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <Form onSubmit={handleSearch}>
            <Row className="g-3">
              <Col md={6}>
                <InputGroup>
                  <FormControl
                    placeholder="Search users..."
                    name="search"
                    defaultValue={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  />
                  <Button variant="outline-secondary" type="submit">
                    <FaSearch />
                  </Button>
                </InputGroup>
              </Col>
              <Col md={4}>
                <Form.Select 
                  name="role" 
                  value={filters.role}
                  onChange={handleFilterChange}
                >
                  <option value="">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="user">User</option>
                </Form.Select>
              </Col>
              <Col md={2}>
                <Button 
                  variant="outline-secondary" 
                  className="w-100"
                  onClick={() => setFilters({
                    search: '',
                    role: '',
                    page: 1,
                    limit: 10
                  })}
                >
                  Clear Filters
                </Button>
              </Col>
            </Row>
          </Form>
        </div>
      </div>

      {/* Users Table */}
      <div className="card">
        <div className="table-responsive">
          <Table hover className="mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map(user => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{renderRoleBadge(user.role)}</td>
                    <td>{renderStatusBadge(user.isActive)}</td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="text-primary"
                        onClick={() => handleEdit(user)}
                      >
                        <FaEdit />
                      </Button>
                      {user.role !== 'admin' && (
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="text-danger"
                          onClick={() => handleDelete(user._id)}
                        >
                          <FaTrash />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    No users found. Create your first user!
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="d-flex justify-content-center p-3">
            <Pagination>
              <Pagination.Prev 
                onClick={() => handlePageChange(Math.max(1, filters.page - 1))}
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
                onClick={() => handlePageChange(Math.min(totalPages, filters.page + 1))}
                disabled={filters.page === totalPages}
              />
            </Pagination>
          </div>
        )}
      </div>

      {/* Add/Edit User Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {currentUser ? 'Edit User' : 'Add New User'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control 
                type="text" 
                name="name" 
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter full name"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email address *</Form.Label>
              <Form.Control 
                type="email" 
                name="email" 
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter email"
                isInvalid={!!formErrors.email}
                disabled={!!currentUser}
                required
              />
              <Form.Control.Feedback type="invalid">
                {formErrors.email}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                {currentUser ? 'New Password' : 'Password *'}
                {currentUser && <small className="text-muted ms-2">(leave blank to keep current password)</small>}
              </Form.Label>
              <Form.Control 
                type="password" 
                name="password" 
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Enter password"
                isInvalid={!!formErrors.password}
                required={!currentUser}
              />
              <Form.Control.Feedback type="invalid">
                {formErrors.password}
              </Form.Control.Feedback>
            </Form.Group>

            <Row>
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label>Role *</Form.Label>
                  <Form.Select 
                    name="role" 
                    value={formData.role}
                    onChange={handleInputChange}
                    isInvalid={!!formErrors.role}
                    required
                  >
                    <option value="user">User</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {formErrors.role}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <div className="form-check form-switch mt-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="isActive"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                      style={{ width: '2.5em', height: '1.5em' }}
                    />
                    <label className="form-check-label ms-2" htmlFor="isActive">
                      {formData.isActive ? 'Active' : 'Inactive'}
                    </label>
                  </div>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Spinner as="span" size="sm" animation="border" role="status" aria-hidden="true" className="me-2" />
                  Saving...
                </>
              ) : currentUser ? (
                'Update User'
              ) : (
                'Create User'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Users;
