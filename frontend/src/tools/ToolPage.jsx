import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getTool } from './registry';
import { TOOL_COMPONENTS } from './toolComponents';
import { card } from './ui';

const LOGO = '/logo127.png';

const ToolPage = () => {
  const { toolId } = useParams();
  const tool = getTool(toolId);
  const Tool = tool ? TOOL_COMPONENTS[tool.id] : null;

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: '#0b0f19' }}>
      <div className="absolute top-4 left-4 sm:top-8 sm:left-8 z-30">
        <Link href="/"><img src={LOGO} alt="127 Logo" className="h-8 sm:h-12 w-auto brightness-110 cursor-pointer hover:brightness-125 transition-all" draggable="false" /></Link>
      </div>
      <div className="max-w-3xl mx-auto px-6 pt-28 pb-20">
        <Link href="/tools" className="inline-flex items-center gap-2 text-sm text-white text-opacity-60 hover:text-opacity-100 mb-6" data-testid="back-to-toolbox">
          <ArrowLeft className="w-4 h-4" /> Back to toolbox
        </Link>
        {!tool ? (
          <div className="text-center text-white py-20"><p className="text-2xl font-bold mb-2">Tool not found</p><Link href="/tools" className="text-[#8ab4f8]">Browse all tools</Link></div>
        ) : (
          <>
            <h1 className="text-3xl font-bold text-white mb-1" data-testid="tool-title">{tool.name}</h1>
            <p className="text-white text-opacity-60 mb-8">{tool.description}</p>
            <div className="rounded-3xl p-6 sm:p-8" style={card}>
              <Tool />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ToolPage;
