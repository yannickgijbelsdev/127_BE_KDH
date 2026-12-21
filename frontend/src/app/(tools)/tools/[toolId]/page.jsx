import JsonLd from '@/components/JsonLd';
import { toolLd, toolMetadata } from '@/lib/seo';
import ToolGuide from '@/site/ToolGuide';
import { TOOLS, getTool } from '@/tools/registry';

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map((t) => ({ toolId: t.id }));

export async function generateMetadata({ params }) {
  return toolMetadata(getTool((await params).toolId), 'nl');
}

export default async function ToolPage({ params }) {
  const tool = getTool((await params).toolId);
  return (
    <>
      <JsonLd data={toolLd(tool, 'nl')} />
      <ToolGuide tool={tool} lang="nl" />
    </>
  );
}
