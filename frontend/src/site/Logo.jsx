import React, { useState } from 'react';

const ONE = 'M0 24L0 54L27 30.48L27 120L53 120L53 0L26 0Z';
const TWO = 'M99.70 25.18L100.99 25.46L101.84 25.72L102.67 26.03L103.47 26.39L104.25 26.81L105.36 27.53L106.06 28.07L106.73 28.65L107.35 29.27L107.93 29.94L108.47 30.64L108.96 31.37L109.61 32.53L110.13 33.75L110.42 34.58L110.65 35.43L110.88 36.74L110.99 38.06L110.99 40.95L110.88 42.30L110.73 43.19L110.52 44.07L110.25 44.93L110.01 45.57L109.44 46.79L108.75 47.96L107.95 49.05L107.04 50.05L62 93.55L62 120L133.65 120L145.15 95L96.49 95L124.28 68.16L125.16 67.28L126.04 66.34L127.30 64.88L128.10 63.87L129.23 62.31L130.28 60.69L131.25 59.02L132.14 57.30L132.94 55.54L133.65 53.75L134.07 52.53L134.45 51.30L134.80 50.06L135.09 48.81L135.35 47.54L135.57 46.27L135.74 45L135.87 43.72L135.95 42.43L136 41.14L135.98 37.24L135.92 35.98L135.82 34.73L135.67 33.47L135.49 32.23L135.26 30.99L135 29.76L134.69 28.54L134.34 27.32L133.96 26.12L133.53 24.94L133.07 23.77L132.57 22.61L132.03 21.47L131.46 20.35L130.84 19.25L130.20 18.17L129.51 17.11L128.80 16.07L128.05 15.06L127.26 14.07L126.45 13.11L125.60 12.18L124.72 11.28L123.82 10.40L122.89 9.55L121.93 8.74L120.94 7.95L119.93 7.20L118.89 6.49L117.83 5.80L116.75 5.16L115.65 4.54L114.53 3.97L113.39 3.43L112.23 2.93L111.06 2.47L109.88 2.04L108.68 1.66L107.46 1.31L106.24 1L105.01 0.74L103.77 0.51L102.53 0.33L101.27 0.18L100.02 0.08L98.76 0.02L62 0L62 25L97.40 25L98.38 25.03Z';
const SEVEN = 'M144 25L180.35 25L191.85 0L144 0Z';
// "Learn" in Poppins Bold, as high as the numbers and set behind the slash.
const LEARN = 'M271.2 97.4H309.5V120H242V0H271.2ZM409.9 79.3H343.8Q344.5 88.2 349.5 92.9Q354.6 97.6 361.9 97.6Q372.8 97.6 377.1 88.4H408.2Q405.8 97.8 399.6 105.3Q393.4 112.8 384 117.1Q374.6 121.4 362.9 121.4Q348.9 121.4 338 115.4Q327 109.4 320.9 98.3Q314.7 87.2 314.7 72.3Q314.7 57.4 320.8 46.3Q326.9 35.2 337.8 29.2Q348.7 23.2 362.9 23.2Q376.8 23.2 387.5 29.1Q398.3 34.9 404.4 45.6Q410.5 56.4 410.5 70.8Q410.5 74.9 409.9 79.3ZM380.5 63.1Q380.5 55.6 375.4 51.1Q370.3 46.7 362.6 46.7Q355.2 46.7 350.2 50.9Q345.2 55.2 344 63.1ZM459.1 23.2Q469.2 23.2 476.8 27.4Q484.4 31.5 488.5 38.1V24.6H517.7V120H488.5V106.5Q484.2 113.2 476.6 117.3Q469 121.4 458.9 121.4Q447.3 121.4 437.7 115.3Q428.1 109.2 422.6 98Q417 86.8 417 72.1Q417 57.4 422.6 46.3Q428.1 35.2 437.7 29.2Q447.3 23.2 459.1 23.2ZM467.6 48.7Q458.9 48.7 452.8 55Q446.8 61.2 446.8 72.1Q446.8 83.1 452.8 89.5Q458.9 95.9 467.6 95.9Q476.3 95.9 482.4 89.6Q488.5 83.2 488.5 72.3Q488.5 61.4 482.4 55Q476.3 48.7 467.6 48.7ZM595.1 23.6V54.5H587Q576.1 54.5 570.6 59.2Q565.1 63.9 565.1 75.7V120H535.9V24.6H565.1V40.5Q570.3 32.6 578 28.1Q585.6 23.6 595.1 23.6ZM700.9 64.3V120H671.9V68.2Q671.9 58.6 666.9 53.3Q662 48 653.6 48Q645.2 48 640.3 53.3Q635.3 58.6 635.3 68.2V120H606.1V24.6H635.3V37.3Q639.7 30.9 647.3 27.3Q654.8 23.6 664.2 23.6Q680.9 23.6 690.9 34.4Q700.9 45.3 700.9 64.3Z';
const SLASH = 'M199 0L228 0L172.80 120L143.80 120Z';
/** The logo as loose shapes, 228 by 120, for drawing it inside something else, such as a badge. */
export const MARK = { numbers: ONE + TWO + SEVEN, slash: SLASH };

/**
 * The 127 logo, the same drawing as public/img/127-on-dark.svg and 127-on-light.svg. When the pointer
 * reaches it, the numbers hop one after the other and the slash shoots up along its own lean and comes
 * back from below. `learn` adds the word of 127 Learn. The animation always runs to its end, also when the pointer leaves halfway.
 */
const Logo = ({ ink = '#f7f9fd', slash = '#ffb224', learn = false, ...rest }) => {
  const [playing, setPlaying] = useState(false);
  return (
    <svg
      viewBox={`0 0 ${learn ? 701 : 228} 120`} aria-hidden="true" focusable="false" {...rest}
      className={`k-mark${playing ? ' is-playing' : ''}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPlaying(true)}
      onAnimationEnd={(e) => e.animationName === 'k-mark-slash' && setPlaying(false)}
    >
      <rect width={learn ? 701 : 228} height="120" fill="none" pointerEvents="all" />
      <path className="n" fill={ink} d={ONE} />
      <path className="n" fill={ink} d={TWO} />
      <path className="n" fill={ink} d={SEVEN} />
      {learn && <path fill={ink} d={LEARN} />}
      {/* This inner drawing hides the slash above and below the logo, with room for its lean on the sides. */}
      <svg x="-60" y="0" width="360" height="120" viewBox="-60 0 360 120"><path className="s" fill={slash} d={SLASH} /></svg>
    </svg>
  );
};

export default Logo;
