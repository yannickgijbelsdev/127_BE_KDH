import JsonLd from '@/components/JsonLd';
import LearnStart from '@/learn/LearnStart';
import { lessonListLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/learn', 'nl');

export default function LearnPage() {
  return <><JsonLd data={lessonListLd('nl')} /><LearnStart lang="nl" /></>;
}
