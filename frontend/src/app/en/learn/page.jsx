import JsonLd from '@/components/JsonLd';
import LearnHome from '@/learn/LearnHome';
import LearnShell from '@/learn/LearnShell';
import { lessonListLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/learn', 'en');

export default function EnglishLearnPage() {
  return <><JsonLd data={lessonListLd('en')} /><LearnShell><LearnHome /></LearnShell></>;
}
