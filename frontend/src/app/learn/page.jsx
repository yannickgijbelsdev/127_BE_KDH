import JsonLd from '@/components/JsonLd';
import LearnHome from '@/learn/LearnHome';
import LearnShell from '@/learn/LearnShell';
import { lessonListLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/learn', 'nl');

export default function LearnPage() {
  return <LearnShell><JsonLd data={lessonListLd('nl')} /><LearnHome /></LearnShell>;
}
