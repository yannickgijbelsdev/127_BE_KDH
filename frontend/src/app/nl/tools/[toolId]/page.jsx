import JsonLd from '@/components/JsonLd';
import { languagesOf, pageMetadata, toolLd, toolPath, toolSeo } from '@/lib/seo';
import ToolGuide from '@/site/ToolGuide';
import { TOOLS, getTool } from '@/tools/registry';

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.filter((t) => t.nl).map((t) => ({ toolId: t.id }));

export async function generateMetadata({ params }) {
  const tool = getTool((await params).toolId);
  return pageMetadata(toolPath(tool, 'nl'), toolSeo(tool, 'nl'), { lang: 'nl', languages: languagesOf(`/tools/${tool.id}`) });
}

export default async function DutchToolPage({ params }) {
  const tool = getTool((await params).toolId);
  return (
    <>
      <JsonLd data={toolLd(tool, 'nl')} />
      <ToolGuide tool={tool} lang="nl" />
    </>
  );
}
