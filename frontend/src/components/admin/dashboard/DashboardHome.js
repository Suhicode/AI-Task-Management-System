import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Container, Spinner, Alert } from 'react-bootstrap';
import { 
  FaTasks, 
  FaUsers, 
  FaCheckCircle, 
  FaExclamationTriangle, 
  FaClock,
  FaChartBar
} from 'react-icons/fa';
import api from '../../../config/axios';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const DashboardHome = () => {
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    totalUsers: 0,
    activeUsers: 0,
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const [statsRes, tasksRes] = await Promise.all([
        api.get('/v1/admin/dashboard/stats'),
        api.get('/v1/admin/tasks?limit=5&sort=-createdAt')
      ]);

      setStats(statsRes.data);
      setRecentTasks(tasksRes.data.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Chart data
  const chartData = {
    labels: ['Completed', 'In Progress', 'Pending', 'Overdue'],
    datasets: [
      {
        label: 'Tasks',
        data: [
          stats.completedTasks || 0,
          stats.inProgressTasks || 0,
          stats.pendingTasks || 0,
          stats.overdueTasks || 0
        ],
        backgroundColor: [
          'rgba(40, 167, 69, 0.7)',    // Green for completed
          'rgba(23, 162, 184, 0.7)',   // Cyan for in progress
          'rgba(255, 193, 7, 0.7)',    // Yellow for pending
          'rgba(220, 53, 69, 0.7)'     // Red for overdue
        ],
        borderColor: [
          'rgba(40, 167, 69, 1)',
          'rgba(23, 162, 184, 1)',
          'rgba(255, 193, 7, 1)',
          'rgba(220, 53, 69, 1)'
        ],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Tasks Overview',
        font: {
          size: 16
        }
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <span className="badge bg-success">Completed</span>;
      case 'in_progress':
        return <span className="badge bg-info">In Progress</span>;
      case 'pending':
        return <span className="badge bg-warning">Pending</span>;
      case 'overdue':
        return <span className="badge bg-danger">Overdue</span>;
      default:
        return <span className="badge bg-secondary">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <Container fluid className="py-4">
      <h2 className="mb-4">Dashboard Overview</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col xl={3} md={6} className="mb-4">
          <Card className="border-left-primary shadow h-100 py-2">
            <Card.Body>
              <Row className="no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                    Total Tasks
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.totalTasks}
                  </div>
                </div>
                <div className="col-auto">
                  <FaTasks className="fas fa-calendar fa-2x text-gray-300" />
                </div>
              </Row>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <Card className="border-left-success shadow h-100 py-2">
            <Card.Body>
              <Row className="no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                    Completed Tasks
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.completedTasks}
                  </div>
                </div>
                <div className="col-auto">
                  <FaCheckCircle className="fas fa-dollar-sign fa-2x text-gray-300" />
                </div>
              </Row>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <Card className="border-left-warning shadow h-100 py-2">
            <Card.Body>
              <Row className="no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                    Pending Tasks
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.pendingTasks}
                  </div>
                </div>
                <div className="col-auto">
                  <FaExclamationTriangle className="fas fa-comments fa-2x text-gray-300" />
                </div>
              </Row>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <Card className="border-left-info shadow h-100 py-2">
            <Card.Body>
              <Row className="no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-info text-uppercase mb-1">
                    Total Users
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.totalUsers}
                  </div>
                </div>
                <div className="col-auto">
                  <FaUsers className="fas fa-clipboard-list fa-2x text-gray-300" />
                </div>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col lg={8} className="mb-4">
          <Card className="shadow mb-4">
            <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
              <h6 className="m-0 font-weight-bold text-primary">Tasks Overview</h6>
            </Card.Header>
            <Card.Body>
              <div className="chart-bar">
                <Bar data={chartData} options={chartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4} className="mb-4">
          <Card className="shadow mb-4">
            <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
              <h6 className="m-0 font-weight-bold text-primary">Recent Tasks</h6>
            </Card.Header>
            <Card.Body>
              {recentTasks.length > 0 ? (
                <div className="list-group list-group-flush">
                  {recentTasks.map((task) => (
                    <div 
                      key={task._id}
                      className="list-group-item list-group-item-action px-0 py-2"
                    >
                      <div className="d-flex w-100 justify-content-between">
                        <h6 className="mb-1 text-truncate" style={{ maxWidth: '200px' }}>
                          {task.title}
                        </h6>
                        <small>{getStatusBadge(task.status)}</small>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          {task.assignedTo?.name || 'Unassigned'}
                        </small>
                        <small className="text-muted">
                          {new Date(task.dueDate).toLocaleDateString()}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted mb-0">No recent tasks found.</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={6} className="mb-4">
          <Card className="shadow">
            <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
              <h6 className="m-0 font-weight-bold text-primary">Task Status Distribution</h6>
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span>Completed</span>
                  <span>{stats.completedTasks || 0}</span>
                </div>
                <div className="progress">
                  <div 
                    className="progress-bar bg-success" 
                    role="progressbar" 
                    style={{ width: `${(stats.completedTasks / stats.totalTasks) * 100 || 0}%` }}
                    aria-valuenow={stats.completedTasks || 0}
                    aria-valuemin="0"
                    aria-valuemax={stats.totalTasks || 0}
                  ></div>
                </div>
              </div>
              
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span>In Progress</span>
                  <span>{stats.inProgressTasks || 0}</span>
                </div>
                <div className="progress">
                  <div 
                    className="progress-bar bg-info" 
                    role="progressbar" 
                    style={{ width: `${(stats.inProgressTasks / stats.totalTasks) * 100 || 0}%` }}
                    aria-valuenow={stats.inProgressTasks || 0}
                    aria-valuemin="0"
                    aria-valuemax={stats.totalTasks || 0}
                  ></div>
                </div>
              </div>
              
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span>Pending</span>
                  <span>{stats.pendingTasks || 0}</span>
                </div>
                <div className="progress">
                  <div 
                    className="progress-bar bg-warning" 
                    role="progressbar" 
                    style={{ width: `${(stats.pendingTasks / stats.totalTasks) * 100 || 0}%` }}
                    aria-valuenow={stats.pendingTasks || 0}
                    aria-valuemin="0"
                    aria-valuemax={stats.totalTasks || 0}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="d-flex justify-content-between mb-1">
                  <span>Overdue</span>
                  <span>{stats.overdueTasks || 0}</span>
                </div>
                <div className="progress">
                  <div 
                    className="progress-bar bg-danger" 
                    role="progressbar" 
                    style={{ width: `${(stats.overdueTasks / stats.totalTasks) * 100 || 0}%` }}
                    aria-valuenow={stats.overdueTasks || 0}
                    aria-valuemin="0"
                    aria-valuemax={stats.totalTasks || 0}
                  ></div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="shadow">
            <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
              <h6 className="m-0 font-weight-bold text-primary">Quick Actions</h6>
            </Card.Header>
            <Card.Body>
              <div className="row text-center">
                <div className="col-md-6 mb-4">
                  <div className="card border-left-primary h-100 py-2">
                    <div className="card-body">
                      <div className="no-gutters align-items-center">
                        <div className="mb-2">
                          <FaTasks className="fa-2x text-gray-300" />
                        </div>
                        <a href="/admin/tasks/new" className="text-decoration-none">
                          <h6 className="text-primary">Create New Task</h6>
                        </a>
                        <p className="text-muted small mb-0">Add a new task to the system</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6 mb-4">
                  <div className="card border-left-success h-100 py-2">
                    <div className="card-body">
                      <div className="no-gutters align-items-center">
                        <div className="mb-2">
                          <FaUsers className="fa-2x text-gray-300" />
                        </div>
                        <a href="/admin/users/new" className="text-decoration-none">
                          <h6 className="text-success">Add New User</h6>
                        </a>
                        <p className="text-muted small mb-0">Create a new user account</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6 mb-4">
                  <div className="card border-left-info h-100 py-2">
                    <div className="card-body">
                      <div className="no-gutters align-items-center">
                        <div className="mb-2">
                          <FaChartBar className="fa-2x text-gray-300" />
                        </div>
                        <a href="/admin/reports" className="text-decoration-none">
                          <h6 className="text-info">View Reports</h6>
                        </a>
                        <p className="text-muted small mb-0">Generate and view reports</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="card border-left-warning h-100 py-2">
                    <div className="card-body">
                      <div className="no-gutters align-items-center">
                        <div className="mb-2">
                          <FaClock className="fa-2x text-gray-300" />
                        </div>
                        <a href="/admin/tasks?status=overdue" className="text-decoration-none">
                          <h6 className="text-warning">Overdue Tasks</h6>
                        </a>
                        <p className="text-muted small mb-0">View all overdue tasks</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default DashboardHome;
