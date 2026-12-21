import JsonLd from '@/components/JsonLd';
import { pageMetadata, toolLd, toolPath } from '@/lib/seo';
import { TOOLS, getTool } from '@/tools/registry';

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map((t) => ({ toolId: t.id }));

export async function generateMetadata({ params }) {
  const tool = getTool((await params).toolId);
  return pageMetadata(toolPath(tool), { title: `${tool.name} | 127`, description: tool.description });
}

export default async function ToolPage({ params }) {
  return <JsonLd data={toolLd(getTool((await params).toolId))} />;
}
