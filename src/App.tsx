import React from 'react';
import { SystemProvider, useSystem } from './context/SystemContext';
import { AuthPage } from './components/AuthPage';
import { Navbar } from './components/Navbar';
import { CustomerDashboard } from './components/CustomerDashboard';
import { WorkshopDashboard } from './components/WorkshopDashboard';
import { SupportDashboard } from './components/SupportDashboard';
import { AIAssistant } from './components/AIAssistant';

const MainRouter: React.FC = () => {
  const { currentUser } = useSystem();

  if (!currentUser) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <Navbar />
      <main>
        {currentUser.role === 'Customer' && <CustomerDashboard />}
        {currentUser.role === 'Workshop' && <WorkshopDashboard />}
        {currentUser.role === 'SupportTeam' && <SupportDashboard />}
      </main>
      <AIAssistant />
    </div>
  );
};

export default function App() {
  return (
    <SystemProvider>
      <MainRouter />
    </SystemProvider>
  );
}