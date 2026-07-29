// Returns a random locally-hosted tech background image (video posters in /public/videos).
const TOTAL = 16;

export const getRandomLocalBackground = () => {
  const n = Math.floor(Math.random() * TOTAL) + 1;
  return `/videos/v${n}.jpg`;
};
