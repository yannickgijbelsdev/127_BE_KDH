import JsonLd from '@/components/JsonLd';
import LessonPage from '@/learn/LessonPage';
import { LESSONS, getLesson } from '@/learn/registry';
import { lessonLd, lessonMetadata } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => LESSONS.map((l) => ({ lessonId: l.id }));

export async function generateMetadata({ params }) {
  return lessonMetadata(getLesson((await params).lessonId), 'en');
}

export default async function Page({ params }) {
  const lesson = getLesson((await params).lessonId);
  return <><JsonLd data={lessonLd(lesson, 'en')} /><LessonPage lesson={lesson} lang="en" /></>;
}
