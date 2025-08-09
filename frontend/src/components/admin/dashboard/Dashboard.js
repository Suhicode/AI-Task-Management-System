import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { Container, Navbar, Nav, Button, Spinner, Alert, Row, Col, Image, Dropdown, Offcanvas } from 'react-bootstrap';
import { FaSignOutAlt, FaTasks, FaUsers, FaUpload, FaTachometerAlt, FaBars, FaUserCircle, FaBell, FaCog } from 'react-icons/fa';
import api from '../../../config/axios';
import { useAuth } from '../../../context/AuthContext';

const Dashboard = () => {
  // State and hooks at the top level
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showSidebar, setShowSidebar] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { currentUser, logout } = useAuth();

  // Define navigation items with unique IDs
  const navItems = useMemo(() => [
    { id: 'dashboard', path: '/admin/dashboard', label: 'Dashboard', icon: <FaTachometerAlt className="me-2" /> },
    { id: 'tasks', path: '/admin/tasks', label: 'Tasks', icon: <FaTasks className="me-2" /> },
    { id: 'users', path: '/admin/users', label: 'Users', icon: <FaUsers className="me-2" /> },
    { id: 'upload-tasks', path: '/admin/upload-tasks', label: 'Upload Tasks', icon: <FaUpload className="me-2" /> }
  ], []);
  
  // Use currentUser from context
  const user = currentUser;
  
  // Check if a path is active
  const isActive = useCallback((path) => {
    return pathname === path ? 'active' : '';
  }, [pathname]);

  // Toggle sidebar for mobile view
  const toggleSidebar = useCallback(() => {
    setShowSidebar(prev => !prev);
  }, []);

  // Handle logout
  const onLogout = async () => {
    try {
      // Try to call logout API endpoint
      await api.post('/admin/logout', {});
    } catch (err) {
      console.error('Logout API error:', err);
    }
    
    // Always clear local storage and redirect regardless of API success
    localStorage.removeItem('token');
    localStorage.removeItem('isAuthenticated');
    
    // Use context logout if available
    if (logout) {
      logout();
    }
    
    // Navigate to login page
    navigate('/admin/login');
  };

  // Use effect for initial authentication check
  useEffect(() => {
    const token = localStorage.getItem('token');
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    
    if (!token || !isAuthenticated) {
      navigate('/admin/login', { state: { from: pathname } });
      return;
    }
    
    // If we have currentUser from context, we're good to go
    if (currentUser) {
      setLoading(false);
      return;
    }
    
    // Otherwise, try to fetch user data
    const fetchUser = async () => {
      try {
        const res = await api.get('/admin/me');
        setLoading(false);
      } catch (err) {
        console.error('Error fetching user data:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('isAuthenticated');
        navigate('/admin/login', { state: { from: pathname } });
      }
    };
    
    fetchUser();
  }, [navigate, currentUser, pathname]);

  // Loading and error states
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <Spinner animation="border" role="status" />
      </div>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }
  
  // Handle logout
  const handleLogout = () => {
    onLogout();
  };
  
  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div className="bg-dark text-white" style={{ width: '250px', minHeight: '100vh' }}>
        <div className="p-3 border-bottom text-center">
          <h4 className="mb-0">
            <span className="text-primary">AI</span> Task Manager
          </h4>
        </div>
        <Nav className="flex-column p-3">
          {navItems.map((item) => (
            <Nav.Link 
              key={item.id}
              onClick={() => navigate(item.path)} 
              className={`text-white mb-2 d-flex align-items-center ${isActive(item.path) ? 'bg-primary' : ''}`}
            >
              {item.icon}
              {item.label}
            </Nav.Link>
          ))}
        </Nav>
        <div className="mt-4 p-3 pt-3 border-top">
          <div className="d-flex align-items-center mb-3">
            <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
              <span className="text-white fw-bold">{user?.username?.charAt(0)?.toUpperCase() || 'A'}</span>
            </div>
            <div className="ms-2">
              <div className="text-white">{user?.username || 'Admin'}</div>
              <small className="text-muted">Administrator</small>
            </div>
          </div>
          <Button 
            variant="outline-light" 
            size="sm" 
            className="w-100 d-flex align-items-center justify-content-center"
            onClick={onLogout}
          >
            <FaSignOutAlt className="me-2" /> Logout
          </Button>
        </div>
      </div>
      {/* Mobile Offcanvas Sidebar */}
      <Offcanvas show={showSidebar} onHide={toggleSidebar} className="d-lg-none">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Admin Menu</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="p-0">
          <Nav className="flex-column">
            {navItems.map((item) => (
              <Nav.Link 
                key={item.id}
                href={item.path} 
                className={`nav-link ${isActive(item.path)}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                  setShowSidebar(false);
                }}
              >
                {item.icon}
                {item.label}
              </Nav.Link>
            ))}
          </Nav>
        </Offcanvas.Body>
      </Offcanvas>

      {/* Main Content */}
      <div className="flex-grow-1 d-flex flex-column" style={{ overflow: 'hidden' }}>
        {/* Top Navigation Bar */}
        <Navbar bg="white" expand="lg" className="shadow-sm">
          <Container fluid>
            <div className="d-flex align-items-center">
              <button 
                type="button"
                className="btn btn-link text-dark d-lg-none me-2" 
                onClick={toggleSidebar}
              >
                <FaBars />
              </button>
              <div className="d-flex align-items-center">
                <Image 
                  src={user?.avatar || '/default-avatar.png'} 
                  alt="User Avatar" 
                  roundedCircle 
                  width={32} 
                  height={32} 
                  className="me-2"
                />
                <span className="d-none d-md-inline">{user?.name || 'User'}</span>
              </div>
              <Navbar.Brand href="/admin/dashboard" className="d-none d-md-block">
                <span className="h5 mb-0">
                  <span className="text-primary">AI</span> Task Manager
                </span>
              </Navbar.Brand>
            </div>
            
            <div className="d-flex align-items-center">
              <div className="position-relative me-3 d-none d-md-block">
                <button 
                  type="button"
                  className="btn btn-link text-dark position-relative"
                >
                  <FaBell size={20} />
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    3
                    <span className="visually-hidden">unread notifications</span>
                  </span>
                </button>
              </div>
              
              <Dropdown align="end">
                <Dropdown.Toggle variant="link" className="text-dark text-decoration-none d-flex align-items-center">
                  <div className="me-2 d-none d-md-block text-end">
                    <div className="fw-bold">{currentUser?.name || 'Admin'}</div>
                    <small className="text-muted">{currentUser?.role || 'Administrator'}</small>
                  </div>
                  <div className="position-relative">
                    <FaUserCircle size={32} />
                    <span className="position-absolute bottom-0 end-0 bg-success rounded-circle" style={{ width: '10px', height: '10px', border: '2px solid #fff' }}></span>
                  </div>
                </Dropdown.Toggle>
                
                <Dropdown.Menu className="dropdown-menu-end">
                  <Dropdown.Item href="/admin/profile">
                    <FaUserCircle className="me-2" /> Profile
                  </Dropdown.Item>
                  <Dropdown.Item href="/admin/settings">
                    <FaCog className="me-2" /> Settings
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleLogout}>
                    <FaSignOutAlt className="me-2" /> Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </Container>
        </Navbar>
        
        {/* Main Content Area */}
        <main className="flex-grow-1 p-3 p-md-4" style={{ overflowY: 'auto' }}>
          <div className="container-fluid">
            <Outlet />
          </div>
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-top py-3">
          <Container fluid>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center">
              <div className="mb-2 mb-md-0">
                <span className="text-muted"> 2023 Task Manager. All rights reserved.</span>
              </div>
              <div>
                <a href="/help" className="text-decoration-none me-3 text-muted">Help</a>
                <a href="/terms" className="text-decoration-none me-3 text-muted">Terms</a>
                <a href="/privacy" className="text-decoration-none text-muted">Privacy</a>
              </div>
            </div>
          </Container>
        </footer>
      </div>
    </div>
  );
};

export default Dashboard;
