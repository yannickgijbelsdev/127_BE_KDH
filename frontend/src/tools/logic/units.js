// Per kind: [id, English, Dutch, size in the first unit's base]. Temperature is worked out apart.
export const UNITS = {
  length: [['mm', 'Millimetre', 'Millimeter', 0.001], ['cm', 'Centimetre', 'Centimeter', 0.01], ['m', 'Metre', 'Meter', 1], ['km', 'Kilometre', 'Kilometer', 1000], ['in', 'Inch', 'Inch', 0.0254], ['ft', 'Foot', 'Voet', 0.3048], ['yd', 'Yard', 'Yard', 0.9144], ['mi', 'Mile', 'Mijl', 1609.344]],
  weight: [['mg', 'Milligram', 'Milligram', 0.000001], ['g', 'Gram', 'Gram', 0.001], ['kg', 'Kilogram', 'Kilogram', 1], ['t', 'Tonne', 'Ton', 1000], ['oz', 'Ounce', 'Ounce', 0.028349523125], ['lb', 'Pound', 'Amerikaans pond', 0.45359237], ['st', 'Stone', 'Stone', 6.35029318]],
  volume: [['ml', 'Millilitre', 'Milliliter', 0.001], ['cl', 'Centilitre', 'Centiliter', 0.01], ['dl', 'Decilitre', 'Deciliter', 0.1], ['l', 'Litre', 'Liter', 1], ['m3', 'Cubic metre', 'Kubieke meter', 1000], ['tsp', 'Teaspoon (5 ml)', 'Theelepel (5 ml)', 0.005], ['tbsp', 'Tablespoon (15 ml)', 'Eetlepel (15 ml)', 0.015], ['cup', 'US cup', 'Amerikaanse cup', 0.2365882365], ['floz', 'US fluid ounce', 'Amerikaanse fluid ounce', 0.0295735295625], ['gal', 'US gallon', 'Amerikaanse gallon', 3.785411784]],
  temperature: [['c', 'Celsius', 'Celsius'], ['f', 'Fahrenheit', 'Fahrenheit'], ['k', 'Kelvin', 'Kelvin']],
  area: [['cm2', 'Square centimetre', 'Vierkante centimeter', 0.0001], ['m2', 'Square metre', 'Vierkante meter', 1], ['a', 'Are', 'Are', 100], ['ha', 'Hectare', 'Hectare', 10000], ['km2', 'Square kilometre', 'Vierkante kilometer', 1000000], ['ft2', 'Square foot', 'Vierkante voet', 0.09290304], ['ac', 'Acre', 'Acre', 4046.8564224]],
  speed: [['kmh', 'Kilometres per hour', 'Kilometer per uur', 1 / 3.6], ['ms', 'Metres per second', 'Meter per seconde', 1], ['mph', 'Miles per hour', 'Mijl per uur', 0.44704], ['kn', 'Knot', 'Knoop', 1852 / 3600]],
};

const toC = { c: (x) => x, f: (x) => ((x - 32) * 5) / 9, k: (x) => x - 273.15 };
const fromC = { c: (x) => x, f: (x) => (x * 9) / 5 + 32, k: (x) => x + 273.15 };

export const convert = (kind, value, from, to) => {
  if (kind === 'temperature') return fromC[to](toC[from](value));
  const size = (id) => UNITS[kind].find((u) => u[0] === id)[3];
  return (value * size(from)) / size(to);
};
