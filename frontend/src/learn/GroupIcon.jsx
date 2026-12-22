import React from 'react';
import { Boxes, Cloud, KeyRound, Mail, Monitor, Search, Smartphone, UserCog } from 'lucide-react';

const ICONS = { outlook: Mail, 'onedrive-teams': Cloud, 'm365-admin': UserCog, windows: Monitor, google: Search, phone: Smartphone, security: KeyRound, other: Boxes };

export const GroupIcon = ({ id }) => { const Icon = ICONS[id] || Boxes; return <Icon className="k-ico" aria-hidden="true" />; };
