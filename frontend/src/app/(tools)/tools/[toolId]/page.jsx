import JsonLd from '@/components/JsonLd';
import { languagesOf, pageMetadata, toolLd, toolPath, toolSeo } from '@/lib/seo';
import ToolGuide from '@/site/ToolGuide';
import { TOOLS, getTool } from '@/tools/registry';

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map((t) => ({ toolId: t.id }));

export async function generateMetadata({ params }) {
  const tool = getTool((await params).toolId);
  return pageMetadata(toolPath(tool), toolSeo(tool, 'en'), { languages: tool.nl && languagesOf(`/tools/${tool.id}`) });
}

export default async function ToolPage({ params }) {
  const tool = getTool((await params).toolId);
  return (
    <>
      <JsonLd data={toolLd(tool)} />
      <ToolGuide tool={tool} />
    </>
  );
}
