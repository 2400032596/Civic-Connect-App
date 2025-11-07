import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Layout from './components/Layout';

import CitizenDashboard from './components/citizen/CitizenDashboard';
import SubmitIssue from './components/citizen/SubmitIssue';
import MyIssues from './components/citizen/MyIssues';

import PoliticianDashboard from './components/politician/PoliticianDashboard';
import IssuesManager from './components/politician/IssuesManager';
import AnnouncementsManager from './components/politician/AnnouncementsManager';

import ModeratorDashboard from './components/moderator/ModeratorDashboard';
import ModerateContent from './components/moderator/ModerateContent';

import AdminDashboard from './components/admin/AdminDashboard';
import UserManagement from './components/admin/UserManagement';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderContent = () => {
    switch (user.role) {
      case 'citizen':
        switch (activeTab) {
          case 'dashboard':
            return <CitizenDashboard />;
          case 'submit':
            return <SubmitIssue />;
          case 'my-issues':
            return <MyIssues />;
          default:
            return <CitizenDashboard />;
        }

      case 'politician':
        switch (activeTab) {
          case 'dashboard':
            return <PoliticianDashboard />;
          case 'issues':
            return <IssuesManager />;
          case 'announcements':
            return <AnnouncementsManager />;
          default:
            return <PoliticianDashboard />;
        }

      case 'moderator':
        switch (activeTab) {
          case 'dashboard':
            return <ModeratorDashboard />;
          case 'issues':
            return <ModerateContent type="issues" />;
          case 'responses':
            return <ModerateContent type="responses" />;
          case 'announcements':
            return <ModerateContent type="announcements" />;
          default:
            return <ModeratorDashboard />;
        }

      case 'admin':
        switch (activeTab) {
          case 'dashboard':
            return <AdminDashboard />;
          case 'users':
            return <UserManagement />;
          case 'analytics':
            return <AdminDashboard />;
          default:
            return <AdminDashboard />;
        }

      default:
        return <div>Unknown role</div>;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
