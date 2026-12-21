'use client';
import { useEffect, useState } from 'react';
import AdminLogin from './AdminLogin';
import AdminNavBar from './AdminNavBar';
import AdminSetup from './AdminSetup';
import { useIsAdmin } from '@/lib/useIsAdmin';

/**
 * Around the Autosoft pages: the setup when there is no account yet, otherwise the login for
 * everyone who is not logged in. The backend checks the login again on every request.
 */
const AdminArea = ({ children }) => {
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const isAdmin = useIsAdmin();

  useEffect(() => {
    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/admin/needs-setup`)
      .then((r) => r.json())
      .then((data) => setNeedsSetup(!!data.needs_setup))
      .catch((err) => console.error('Failed to check setup status:', err))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-[#202124] flex items-center justify-center">
        <div className="text-[#e8eaed]">Loading...</div>
      </div>
    );
  }
  if (needsSetup) return <AdminSetup onSetupComplete={() => setNeedsSetup(false)} />;
  if (!isAdmin) return <AdminLogin />;
  return <><AdminNavBar />{children}</>;
};

export default AdminArea;
