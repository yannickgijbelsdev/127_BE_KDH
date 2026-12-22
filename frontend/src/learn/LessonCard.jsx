'use client';
import React from 'react';
import Link from 'next/link';
import { ArrowRight, Boxes, Cloud, KeyRound, Mail, Monitor, Search, Smartphone, UserCog } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { groupName, lessonHref, lessonText } from './registry';

const ICONS = { outlook: Mail, 'onedrive-teams': Cloud, 'm365-admin': UserCog, windows: Monitor, google: Search, phone: Smartphone, security: KeyRound, other: Boxes };
export const GroupIcon = ({ id }) => { const Icon = ICONS[id] || Boxes; return <Icon className="k-ico" aria-hidden="true" />; };

const LessonCard = ({ lesson }) => {
  const lang = useLang();
  const { name, description } = lessonText(lesson, lang);
  return (
    <li>
      <Link href={lessonHref(lesson, lang)} prefetch={false} className="k-card" data-testid={`lesson-card-${lesson.id}`}>
        <span className="k-card-ic" aria-hidden="true"><GroupIcon id={lesson.group} /></span>
        <h3>{name}</h3>
        <p>{description}</p>
        <span className="k-cat">{groupName(lesson.group, lang)} · {lesson.minutes} min <ArrowRight className="k-ico" aria-hidden="true" /></span>
      </Link>
    </li>
  );
};

export default LessonCard;
