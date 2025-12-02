import React from 'react';
import UserDashboard from './UserDashboard';
import AdminDashboard from './AdminDashboard';

const Dashboard = ({ user, onNavigate }) => {
  const isAdmin = user?.role === 'admin';

  return (
    <div className="dashboard-wrapper">
      {isAdmin ? (
        <AdminDashboard user={user} onNavigate={onNavigate} />
      ) : (
        <UserDashboard user={user} onNavigate={onNavigate} />
      )}
    </div>
  );
};

export default Dashboard;
