import ToolEditor from '@/components/admin/ToolEditor';

// The tools the backend creates in its database (backend/server.py).
export const dynamicParams = false;
export const generateStaticParams = () => ['dpd', 'printer', 'sscreen', 'wea', 'password'].map((toolId) => ({ toolId }));

export default function Page() {
  return <ToolEditor />;
}
