import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Users from './pages/Users';
import UserDetail from './pages/UserDetail';
import Students from './pages/Students';
import StudentDetail from './pages/StudentDetail';
import StudentEdit from './pages/StudentEdit';
import Classes from './pages/Classes';
import ClassDetail from './pages/ClassDetail';
import AuditLogs from './pages/AuditLogs';
import './App.css';

interface PrivateRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children, requiredRoles }) => {
  const token = sessionStorage.getItem('token');
  const userStr = sessionStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  if (!token) {
    return <Navigate to="/login" />;
  }

  // 如果指定了需要的角色，检查用户是否有权限
  if (requiredRoles && user && !requiredRoles.includes(user.role)) {
    return <Navigate to="/dashboard" />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          >
            <Route index element={<Home />} />
            <Route
              path="users"
              element={
                <PrivateRoute requiredRoles={['admin', 'leader']}>
                  <Users />
                </PrivateRoute>
              }
            />
            <Route
              path="users/:id"
              element={
                <PrivateRoute requiredRoles={['admin', 'leader']}>
                  <UserDetail />
                </PrivateRoute>
              }
            />
            <Route
              path="students/:id"
              element={
                <PrivateRoute>
                  <StudentDetail />
                </PrivateRoute>
              }
            />
            <Route
              path="students/edit/:id"
              element={
                <PrivateRoute requiredRoles={['admin', 'leader']}>
                  <StudentEdit />
                </PrivateRoute>
              }
            />
            <Route
              path="classes"
              element={
                <PrivateRoute>
                  <Classes />
                </PrivateRoute>
              }
            />
            <Route
              path="classes/:id"
              element={
                <PrivateRoute>
                  <ClassDetail />
                </PrivateRoute>
              }
            />
            <Route
              path="logs"
              element={
                <PrivateRoute requiredRoles={['admin']}>
                  <AuditLogs />
                </PrivateRoute>
              }
            />
          </Route>
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </ConfigProvider>
  );
}

export default App;
