import JsonLd from '@/components/JsonLd';
import LearnStart from '@/learn/LearnStart';
import { lessonListLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/learn', 'en');

export default function EnglishLearnPage() {
  return <><JsonLd data={lessonListLd('en')} /><LearnStart lang="en" /></>;
}
