import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Spinner } from 'react-bootstrap';
import { FaTasks, FaCalendarAlt, FaBell, FaUserCog } from 'react-icons/fa';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../config/axios';
import './UserDashboard.css';

const UserDashboard = () => {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Mock data for demonstration
  const mockTasks = [
    {
      _id: '1',
      title: 'Complete project proposal',
      dueDate: '2025-06-15',
      status: 'In Progress',
      priority: 'High',
      progress: 60
    },
    {
      _id: '2',
      title: 'Review code changes',
      dueDate: '2025-06-12',
      status: 'Pending',
      priority: 'Medium',
      progress: 20
    },
    {
      _id: '3',
      title: 'Update documentation',
      dueDate: '2025-06-10',
      status: 'Overdue',
      priority: 'High',
      progress: 0
    },
    {
      _id: '4',
      title: 'Team meeting',
      dueDate: '2025-06-18',
      status: 'Pending',
      priority: 'Low',
      progress: 0
    },
    {
      _id: '5',
      title: 'Bug fixes',
      dueDate: '2025-06-20',
      status: 'Pending',
      priority: 'Medium',
      progress: 10
    }
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // In a real app, you would make API calls here
        // For now, we'll use mock data
        setTimeout(() => {
          setStats({
            totalTasks: 15,
            completedTasks: 8,
            pendingTasks: 5,
            overdueTasks: 2
          });
          
          setRecentTasks(mockTasks);
          setLoading(false);
        }, 1000);
        
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try again later.');
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );
  }

  return (
    <Container fluid className="user-dashboard py-4">
      <h2 className="mb-4">Welcome back, {currentUser?.name || 'User'}!</h2>
      
      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3} sm={6} className="mb-3">
          <Card className="stat-card h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Total Tasks</h6>
                  <h3 className="mb-0">{stats.totalTasks}</h3>
                </div>
                <div className="stat-icon bg-primary">
                  <FaTasks className="text-white" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="stat-card h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Completed</h6>
                  <h3 className="mb-0 text-success">{stats.completedTasks}</h3>
                </div>
                <div className="stat-icon bg-success">
                  <FaCalendarAlt className="text-white" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="stat-card h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Pending</h6>
                  <h3 className="mb-0 text-warning">{stats.pendingTasks}</h3>
                </div>
                <div className="stat-icon bg-warning">
                  <FaBell className="text-white" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="stat-card h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Overdue</h6>
                  <h3 className="mb-0 text-danger">{stats.overdueTasks}</h3>
                </div>
                <div className="stat-icon bg-danger">
                  <FaUserCog className="text-white" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Main Content */}
      <Row>
        {/* Recent Tasks */}
        <Col lg={8}>
          <Card className="mb-4 h-100">
            <Card.Header className="d-flex justify-content-between align-items-center bg-white">
              <h5 className="mb-0">Recent Tasks</h5>
              <Button variant="primary" size="sm">View All</Button>
            </Card.Header>
            <Card.Body className="p-0">
              {recentTasks.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Title</th>
                        <th>Due Date</th>
                        <th>Status</th>
                        <th>Priority</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentTasks.map((task) => (
                        <tr key={task._id} className="task-row">
                          <td>{task.title}</td>
                          <td>{new Date(task.dueDate).toLocaleDateString()}</td>
                          <td>
                            <span className={`badge bg-${getStatusBadgeClass(task.status)}`}>
                              {task.status}
                            </span>
                          </td>
                          <td>
                            <span className={`badge bg-${getPriorityBadgeClass(task.priority)}`}>
                              {task.priority}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-5">
                  <p className="text-muted">No recent tasks found</p>
                  <Button variant="primary">Create New Task</Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        {/* Sidebar */}
        <Col lg={4}>
          {/* Upcoming Deadlines */}
          <Card className="mb-4">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Upcoming Deadlines</h5>
            </Card.Header>
            <Card.Body>
              {recentTasks.filter(task => task.status !== 'Completed').length > 0 ? (
                <div className="upcoming-tasks">
                  {recentTasks
                    .filter(task => task.status !== 'Completed')
                    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
                    .slice(0, 5)
                    .map((task) => (
                      <div key={task._id} className="upcoming-task-item mb-3">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <h6 className="mb-1">{task.title}</h6>
                            <small className="text-muted">
                              Due: {new Date(task.dueDate).toLocaleDateString()}
                            </small>
                          </div>
                          <span className={`badge bg-${getPriorityBadgeClass(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                        <div className="progress mt-2" style={{ height: '5px' }}>
                          <div 
                            className={`progress-bar bg-${getPriorityBadgeClass(task.priority)}`} 
                            role="progressbar" 
                            style={{ width: `${task.progress || 0}%` }}
                            aria-valuenow={task.progress || 0}
                            aria-valuemin="0"
                            aria-valuemax="100"
                          ></div>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-3">
                  <p className="text-muted">No upcoming deadlines</p>
                </div>
              )}
            </Card.Body>
          </Card>
          
          {/* Quick Actions */}
          <Card>
            <Card.Header className="bg-white">
              <h5 className="mb-0">Quick Actions</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button variant="primary" className="mb-2">
                  <FaTasks className="me-2" /> Create New Task
                </Button>
                <Button variant="outline-secondary" className="mb-2">
                  <FaCalendarAlt className="me-2" /> View Calendar
                </Button>
                <Button variant="outline-secondary">
                  <FaBell className="me-2" /> Notification Settings
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

// Helper functions for badge styling
const getStatusBadgeClass = (status) => {
  if (!status) return 'secondary';
  
  switch (status.toLowerCase()) {
    case 'completed':
      return 'success';
    case 'in progress':
      return 'primary';
    case 'pending':
      return 'warning';
    case 'overdue':
      return 'danger';
    default:
      return 'secondary';
  }
};

const getPriorityBadgeClass = (priority) => {
  if (!priority) return 'secondary';
  
  switch (priority.toLowerCase()) {
    case 'high':
      return 'danger';
    case 'medium':
      return 'warning';
    case 'low':
      return 'info';
    default:
      return 'secondary';
  }
};

export default UserDashboard;
