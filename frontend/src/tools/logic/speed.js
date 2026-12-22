/** The dial gives slow lines as much room as fast ones: every step takes an equal part. */
export const MARKS = [0, 5, 10, 25, 50, 100, 250, 500, 1000];

/** Where a speed in Mbps sits on the dial, from 0 (left) to 1 (right). */
export const place = (mbps) => {
  if (!(mbps > 0)) return 0;
  const i = MARKS.findIndex((m) => mbps < m);
  if (i < 0) return 1;
  return (i - 1 + (mbps - MARKS[i - 1]) / (MARKS[i] - MARKS[i - 1])) / (MARKS.length - 1);
};

/** The middle of the last three measurements, so that one odd value does not swing the needle. */
export const recent = (values) => {
  const last = values.slice(-3).sort((a, b) => a - b);
  return last.length ? last[Math.floor(last.length / 2)] : 0;
};

/** What the line is good for. down and up in Mbps, response times in ms. 2 = smooth, 1 = just works, 0 = too slow. */
export const uses = ({ down = 0, up = 0, ping = Infinity, busy = ping }) => {
  const grade = (good, ok) => (good ? 2 : ok ? 1 : 0);
  return {
    hd: grade(down >= 10, down >= 5),
    uhd: grade(down >= 40, down >= 25),
    call: grade(down >= 5 && up >= 5 && busy < 200, down >= 2 && up >= 2 && busy < 400),
    game: grade(down >= 5 && ping < 50 && busy < 100, down >= 3 && ping < 100 && busy < 250),
    files: grade(up >= 20, up >= 5),
    family: grade(down >= 100 && up >= 10, down >= 50 && up >= 5),
  };
};

/** Seconds to move a number of gigabytes. */
export const seconds = (gigabytes, mbps) => (mbps > 0 ? (gigabytes * 8000) / mbps : null);

/** A duration in the two largest units that matter: [[1, 'h'], [7, 'min']]. */
export const spell = (s) => {
  if (s < 60) return [[Math.max(1, Math.round(s)), 's']];
  const minutes = Math.round(s / 60);
  if (minutes < 60) return [[minutes, 'min']];
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return [[hours, 'h'], [minutes % 60, 'min']].filter(([n]) => n);
  return [[Math.floor(hours / 24), 'd'], [hours % 24, 'h']].filter(([n]) => n);
};
