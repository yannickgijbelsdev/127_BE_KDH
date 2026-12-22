import React from 'react';
import { Bookmark, CalendarDays, Compass, Crown, Footprints, Heart, Lock, Share2, Sprout, Star, Wrench, Zap } from 'lucide-react';
import { MARK } from '../site/Logo';

// Every kind of badge has its own icon and colour. The metal and the outline tell bronze, silver and gold apart.
const KIND = {
  uses: [Wrench, '#1d5fd0'], fan: [Heart, '#c8324a'], tools: [Compass, '#147a52'],
  shares: [Share2, '#7440c4'], days: [CalendarDays, '#0b7285'], saved: [Bookmark, '#b04a12'],
};
const LEVEL = [Sprout, Footprints, Zap, Star, Crown];

const INK = '#0b0f19';
// rim, face, and the half of the face that lies in the shade
const NONE = ['#c3cad8', '#e9edf4', '#dfe4ee'];
const METAL = [NONE, ['#8a4f22', '#d08d55', '#bd7a43'], ['#6b7689', '#ccd4e0', '#b6c0cf'], ['#b26f00', '#ffc247', '#ffb01f']];
const LEVEL_METAL = [['#7a8498', '#eef1f7', '#dfe4ee'], METAL[1], METAL[2], METAL[3], ['#17784a', '#93e6b5', '#74d59b']];

/** Points around the middle (40, 38), in turn on the outer and the inner radius. */
const around = (corners, outer, inner = outer) => Array.from({ length: corners * 2 }, (_, i) => {
  const r = i % 2 ? inner : outer;
  const a = (Math.PI * i) / corners - Math.PI / 2;
  return `${(40 + r * Math.cos(a)).toFixed(2)},${(38 + r * Math.sin(a)).toFixed(2)}`;
}).join(' ');
const RIM = [around(24, 33), around(24, 33), around(8, 36, 33), around(16, 37, 32)];

/** The dark plate with the 127 logo, cut like the slash. */
const Plate = ({ y, color, fill }) => (
  <><path d={`M14 ${y}H76L66 ${y + 21}H4Z`} fill={fill} /><path transform={`translate(26 ${y + 3.1}) scale(.123)`} d={MARK.numbers + MARK.slash} fill={color} /></>
);

/** A medal with ribbons, the icon of its kind and the 127 logo in its metal. level: 1 bronze, 2 silver, 3 gold, 0 not earned yet. */
export const Medal = ({ kind, level, size = 86 }) => {
  const [Icon, colour] = KIND[kind];
  const [rim, face, shade] = METAL[level];
  return (
    <svg className="k-medal" viewBox="0 0 80 92" width={size} height={size * 1.15} aria-hidden="true" focusable="false" data-level={level}>
      <path d="M20 56H38L30 90L21 83L10 86Z" fill={level ? colour : NONE[2]} />
      <path d="M42 56H60L70 86L59 83L50 90Z" fill={level ? colour : NONE[2]} />
      <polygon points={RIM[level]} fill={rim} />
      <circle cx="40" cy="38" r="28" fill={face} />
      <path d="M51.7 12.6A28 28 0 0 1 28.3 63.4Z" fill={shade} />
      <Icon x={29} y={11.5} width={22} height={22} color={level ? INK : '#7b8598'} strokeWidth={2.2} />
      <Plate y={35.5} color={level ? face : '#f7f9fd'} fill={level ? INK : '#a3adbf'} />
      {level === 0 && <g><circle cx="65" cy="16" r="11" fill="#5a6275" /><Lock x={59} y={10} width={12} height={12} color="#fff" strokeWidth={2.6} /></g>}
      {level > 1 && Array.from({ length: level }, (_, i) => <path key={i} transform={`translate(${40 + (i - (level - 1) / 2) * 9} 61)`} d="M0-4.2L1.2-1.4L4.2-1.2L1.9.8L2.6 3.8L0 2.2L-2.6 3.8L-1.9.8L-4.2-1.2L-1.2-1.4Z" fill={INK} />)}
    </svg>
  );
};

/** The shield of a level, with its icon and the 127 logo. */
export const Shield = ({ level, on = true, size = 64 }) => {
  const Icon = LEVEL[level];
  const [rim, face, shade] = on ? LEVEL_METAL[level] : NONE;
  return (
    <svg className="k-shield" viewBox="0 0 80 88" width={size} height={size * 1.1} aria-hidden="true" focusable="false">
      <path d="M40 1L74 11V44C74 64 60 79 40 87C20 79 6 64 6 44V11Z" fill={rim} />
      <path d="M40 7L68 15V44C68 60 57 73 40 80C23 73 12 60 12 44V15Z" fill={face} />
      <path d="M40 7L68 15V44C68 60 57 73 40 80Z" fill={shade} />
      <Icon x={28} y={14} width={24} height={24} color={on ? INK : '#7b8598'} strokeWidth={2.2} />
      <Plate y={42} color={on ? face : '#f7f9fd'} fill={on ? INK : '#a3adbf'} />
    </svg>
  );
};

/** Only the icon of a level, for next to its name. */
export const LevelIcon = ({ level }) => { const Icon = LEVEL[level]; return <Icon className="k-ico" aria-hidden="true" />; };
