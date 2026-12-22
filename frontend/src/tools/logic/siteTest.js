/** Reads an answer that arrives line by line, one JSON event per line, and hands over each event as soon as it is complete. */
export const readEvents = async (body, onEvent) => {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let rest = '';
  for (;;) {
    const { done, value } = await reader.read();
    rest += done ? decoder.decode() : decoder.decode(value, { stream: true });
    const lines = rest.split('\n');
    rest = done ? '' : lines.pop();
    for (const line of lines) if (line.trim()) onEvent(JSON.parse(line));
    if (done) return;
  }
};

export const EMPTY = { steps: [], files: [], checks: [], total: 0, result: null, error: null };

/** The state of the test after one more event. */
export const addEvent = (s, e) => {
  if (e.type === 'plan') return { ...s, steps: e.steps.map((x) => ({ ...x, state: 'waiting' })) };
  if (e.type === 'step') return { ...s, steps: s.steps.map((x) => (x.id === e.id ? { ...x, state: e.state, detail: e.detail || x.detail } : x)) };
  // The files are downloaded a few times. Each round starts at 1 again.
  if (e.type === 'file') return { ...s, files: e.done === 1 ? [e] : [...s.files, e], total: e.total };
  if (e.type === 'check') return { ...s, checks: [...s.checks, e] };
  if (e.type === 'result') return { ...s, result: e };
  if (e.type === 'error') return { ...s, error: e.text };
  return s;
};

/** Good, could be better, or weak: 0 to 100 becomes one of the states a check has as well. */
export const grade = (score) => (score >= 90 ? 'ok' : score >= 50 ? 'warn' : 'bad');

/** Text with `code` in it, as [text, isCode] parts. */
export const parts = (text) => text.split('`').map((x, i) => [x, i % 2 === 1]).filter(([x]) => x);
