import { useEffect } from 'react';

// How a tool tells that it is really done, so the site only then offers to save the result (SaveResult.jsx).
let tools = 0; // open tools that say it themselves
let now = null;
const listeners = new Set();
const tell = (next) => { now = next; listeners.forEach((l) => l(now)); };

export const saysWhenDone = () => tools > 0;
export const onFinished = (l) => { listeners.add(l); if (now) l(now); return () => { listeners.delete(l); }; };

/**
 * For a tool with a clear end, such as a test. result: what came out of this run, a new value for every run,
 * or something false while there is none or the run is not finished or failed.
 * often: people do this many times in a row, so asking once in a while is enough.
 */
export const useFinished = (result, often = false) => {
  useEffect(() => { tools += 1; return () => { tools -= 1; }; }, []);
  useEffect(() => {
    if (!result) return undefined;
    const run = { often };
    tell(run);
    return () => { if (now === run) tell(null); };
  }, [result, often]);
};
