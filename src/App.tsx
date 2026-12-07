import React from 'react';
import { WeddingProvider, useWedding } from './context/WeddingContext';
import { TopHeader } from './components/layout/TopHeader';
import { PublicWeddingInvitation } from './components/public/PublicWeddingInvitation';
import { AdminDashboard } from './components/admin/AdminDashboard';

const MainAppContent: React.FC = () => {
  const { currentView, isGuestMode, isAdminAuthenticated, profile } = useWedding();

  // Dynamically synchronize browser tab title with couple names
  React.useEffect(() => {
    if (profile?.partner1 && profile?.partner2) {
      document.title = `${profile.partner1} & ${profile.partner2} | Convite de Casamento`;
    }
  }, [profile?.partner1, profile?.partner2]);

  // If in guest mode (accessed via individual invitation link ?convidado=...)
  // or not authenticated as couple admin, STRICTLY restrict to the invitation!
  const showAdmin = currentView === 'admin' && isAdminAuthenticated && !isGuestMode;

  return (
    <div className="min-h-screen bg-[#FFF9FA] flex flex-col selection:bg-[#FCE4EC] selection:text-[#4A1521]">
      <TopHeader />
      <div className="flex-1">
        {showAdmin ? (
          <AdminDashboard />
        ) : (
          <PublicWeddingInvitation />
        )}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <WeddingProvider>
      <MainAppContent />
    </WeddingProvider>
  );
}
