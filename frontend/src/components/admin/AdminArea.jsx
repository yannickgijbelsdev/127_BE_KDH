'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminSetup from './AdminSetup';
import { useIsAdmin } from '@/lib/useIsAdmin';
import { usePath } from '@/lib/usePath';

/**
 * Around every admin page: shows the setup when there is no admin yet, and the login to
 * everyone without one. The backend checks the login again on every request.
 */
const AdminArea = ({ children }) => {
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const isAdmin = useIsAdmin();
  const isLogin = usePath() === '/localhost';
  const router = useRouter();

  useEffect(() => {
    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/admin/needs-setup`)
      .then((r) => r.json())
      .then((data) => setNeedsSetup(!!data.needs_setup))
      .catch((err) => console.error('Failed to check setup status:', err))
      .finally(() => setChecking(false));
  }, []);

  const toLogin = !checking && !needsSetup && !isAdmin && !isLogin;
  useEffect(() => { if (toLogin) router.replace('/localhost'); }, [toLogin, router]);

  if (needsSetup) return <AdminSetup onSetupComplete={() => setNeedsSetup(false)} />;
  if (isLogin) return children;
  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#202124] flex items-center justify-center">
        <div className="text-[#e8eaed]">Loading...</div>
      </div>
    );
  }
  return children;
};

export default AdminArea;
