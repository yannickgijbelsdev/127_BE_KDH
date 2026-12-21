import JsonLd from '@/components/JsonLd';
import { toolLd, toolMetadata } from '@/lib/seo';
import ToolGuide from '@/site/ToolGuide';
import { TOOLS, getTool } from '@/tools/registry';

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map((t) => ({ toolId: t.id }));

export async function generateMetadata({ params }) {
  return toolMetadata(getTool((await params).toolId), 'en');
}

export default async function EnglishToolPage({ params }) {
  const tool = getTool((await params).toolId);
  return (
    <>
      <JsonLd data={toolLd(tool, 'en')} />
      <ToolGuide tool={tool} lang="en" />
    </>
  );
}
