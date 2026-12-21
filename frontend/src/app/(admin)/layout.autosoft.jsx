import AdminArea from '@/components/admin/AdminArea';

export const metadata = {
  title: 'Autosoft | 127',
  description: null,
  alternates: null,
  openGraph: null,
  twitter: null,
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return <AdminArea>{children}</AdminArea>;
}
