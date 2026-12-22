import React from 'react';
import { photoUrl } from './store';

/** The photo of someone, or the first letter of the name. */
const Photo = ({ account, size = 36 }) => {
  const src = photoUrl(account);
  return (
    <span className={`k-photo${account?.level ? ` k-ring-${account.level.level}` : ''}`} style={{ width: size, height: size, fontSize: size * 0.44 }}>
      {src ? <img src={src} alt="" width={size} height={size} draggable="false" /> : <span aria-hidden="true">{[...(account?.name || '?')][0].toUpperCase()}</span>}
    </span>
  );
};
export default Photo;

/** A square of at most 512 pixels from the middle of the photo, so a large photo from a phone is small to send. */
export const squarePhoto = async (file) => {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const out = Math.min(512, side);
    const c = document.createElement('canvas');
    c.width = out; c.height = out;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, out, out);
    g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, out, out);
    const blob = await new Promise((r) => { c.toBlob(r, 'image/jpeg', 0.9); });
    if (!blob) throw new Error('not_a_photo');
    return blob;
  } catch { throw new Error('not_a_photo'); } finally { URL.revokeObjectURL(url); }
};
