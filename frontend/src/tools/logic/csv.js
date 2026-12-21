/** Rows and cells of a CSV text. Cells in double quotes may hold commas, new lines and doubled quotes. A semicolon works as well as a comma. */
export const parseCsv = (text) => {
  const s = text.trim().replace(/\r\n/g, '\n');
  const first = s.split('\n')[0];
  const sep = first.includes(',') || !first.includes(';') ? ',' : ';';
  const rows = [[]];
  let cell = '';
  let quoted = false;
  const next = () => { rows[rows.length - 1].push(cell); cell = ''; };
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (s[i + 1] === '"') { cell += '"'; i += 1; } else quoted = false;
    } else if (c === '"' && !cell.trim()) { quoted = true; cell = ''; } else if (c === sep) next();
    else if (c === '\n') { next(); rows.push([]); } else cell += c;
  }
  next();
  return rows;
};

export const csvCell = (value) => {
  const s = typeof value === 'object' ? JSON.stringify(value) : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
