/** Who owes whom after shared costs. expenses: [{ by, cents }], shared by everyone. */
export const settle = (people, expenses) => {
  const total = expenses.reduce((s, e) => s + e.cents, 0);
  const share = Math.floor(total / people.length);
  let rest = total - share * people.length; // cents that do not divide go to the first people
  const balance = people.map((_, i) => {
    const extra = rest > 0 ? 1 : 0;
    rest -= extra;
    return expenses.filter((e) => e.by === i).reduce((s, e) => s + e.cents, 0) - share - extra;
  });
  const open = [...balance];
  const payments = [];
  for (;;) {
    const from = open.indexOf(Math.min(...open));
    const to = open.indexOf(Math.max(...open));
    const cents = Math.min(-open[from], open[to]);
    if (cents <= 0) return { total, balance, payments };
    open[from] += cents;
    open[to] -= cents;
    payments.push({ from, to, cents });
  }
};

/** Fixed monthly payment. kind 'nominal' divides the yearly rate by 12; 'effective' is a yearly rate such as the Belgian JKP. */
export const loan = (amount, yearly, months, kind) => {
  const r = kind === 'effective' ? (1 + yearly / 100) ** (1 / 12) - 1 : yearly / 1200;
  const monthly = r === 0 ? amount / months : (amount * r) / (1 - (1 + r) ** -months);
  return { monthly, total: monthly * months, interest: monthly * months - amount };
};
/** What is left to pay after a number of months. */
export const loanLeft = (amount, yearly, months, kind, after) => {
  const { monthly } = loan(amount, yearly, months, kind);
  const r = kind === 'effective' ? (1 + yearly / 100) ** (1 / 12) - 1 : yearly / 1200;
  if (r === 0) return amount - monthly * after;
  return Math.max(0, amount * (1 + r) ** after - (monthly * ((1 + r) ** after - 1)) / r);
};

export const energyCost = (watt, hours, days, price) => {
  const kwh = (watt / 1000) * hours * days;
  return { kwh, cost: kwh * price };
};
