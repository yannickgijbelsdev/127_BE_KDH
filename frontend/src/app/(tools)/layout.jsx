import ToolsHome from '@/site/ToolsHome';

// The homepage, /tools and every tool share this layout, so search, filter and
// favorites stay as they are when someone opens another tool.
export default function ToolsLayout({ children }) {
  return (
    <>
      {children}
      <ToolsHome />
    </>
  );
}
