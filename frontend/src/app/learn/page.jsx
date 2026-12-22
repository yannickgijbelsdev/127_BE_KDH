import JsonLd from '@/components/JsonLd';
import LearnHome from '@/learn/LearnHome';
import LearnShell from '@/learn/LearnShell';
import { lessonListLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/learn', 'nl');

export default function LearnPage() {
  return <><JsonLd data={lessonListLd('nl')} /><LearnShell><LearnHome /></LearnShell></>;
}
