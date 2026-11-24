import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';

type CategoryKey = 'length' | 'weight' | 'temperature' | 'area' | 'volume' | 'speed' | 'storage' | 'time';

interface UnitOption {
  id: string;
  label: string;
  factorToBase: number;
}

const LINEAR_CATEGORIES: Record<Exclude<CategoryKey, 'temperature'>, { label: string; units: UnitOption[] }> = {
  length: {
    label: 'Length',
    units: [
      { id: 'm', label: 'Meters (m)', factorToBase: 1 },
      { id: 'km', label: 'Kilometers (km)', factorToBase: 1000 },
      { id: 'cm', label: 'Centimeters (cm)', factorToBase: 0.01 },
      { id: 'mm', label: 'Millimeters (mm)', factorToBase: 0.001 },
      { id: 'mi', label: 'Miles (mi)', factorToBase: 1609.344 },
      { id: 'yd', label: 'Yards (yd)', factorToBase: 0.9144 },
      { id: 'ft', label: 'Feet (ft)', factorToBase: 0.3048 },
      { id: 'in', label: 'Inches (in)', factorToBase: 0.0254 },
    ],
  },
  weight: {
    label: 'Weight / Mass',
    units: [
      { id: 'kg', label: 'Kilograms (kg)', factorToBase: 1 },
      { id: 'g', label: 'Grams (g)', factorToBase: 0.001 },
      { id: 'mg', label: 'Milligrams (mg)', factorToBase: 0.000001 },
      { id: 'lb', label: 'Pounds (lb)', factorToBase: 0.45359237 },
      { id: 'oz', label: 'Ounces (oz)', factorToBase: 0.028349523125 },
      { id: 't', label: 'Metric Tons (t)', factorToBase: 1000 },
    ],
  },
  area: {
    label: 'Area',
    units: [
      { id: 'sqm', label: 'Square Meters (m²)', factorToBase: 1 },
      { id: 'sqkm', label: 'Square Kilometers (km²)', factorToBase: 1_000_000 },
      { id: 'sqft', label: 'Square Feet (ft²)', factorToBase: 0.09290304 },
      { id: 'acre', label: 'Acres', factorToBase: 4046.8564224 },
      { id: 'ha', label: 'Hectares (ha)', factorToBase: 10_000 },
    ],
  },
  volume: {
    label: 'Volume',
    units: [
      { id: 'l', label: 'Liters (L)', factorToBase: 1 },
      { id: 'ml', label: 'Milliliters (mL)', factorToBase: 0.001 },
      { id: 'gal', label: 'US Gallons (gal)', factorToBase: 3.785411784 },
      { id: 'cup', label: 'US Cups', factorToBase: 0.2365882365 },
      { id: 'floz', label: 'US Fluid Ounces (fl oz)', factorToBase: 0.02957352956 },
    ],
  },
  speed: {
    label: 'Speed',
    units: [
      { id: 'mps', label: 'Meters / sec (m/s)', factorToBase: 1 },
      { id: 'kmh', label: 'Kilometers / hr (km/h)', factorToBase: 1 / 3.6 },
      { id: 'mph', label: 'Miles / hr (mph)', factorToBase: 0.44704 },
      { id: 'kt', label: 'Knots (kn)', factorToBase: 0.514444444 },
    ],
  },
  storage: {
    label: 'Digital Storage',
    units: [
      { id: 'b', label: 'Bytes (B)', factorToBase: 1 },
      { id: 'kb', label: 'Kilobytes (KB, 1000)', factorToBase: 1000 },
      { id: 'mb', label: 'Megabytes (MB, 1000²)', factorToBase: 1_000_000 },
      { id: 'gb', label: 'Gigabytes (GB, 1000³)', factorToBase: 1_000_000_000 },
      { id: 'tb', label: 'Terabytes (TB, 1000⁴)', factorToBase: 1_000_000_000_000 },
      { id: 'kib', label: 'Kibibytes (KiB, 1024)', factorToBase: 1024 },
      { id: 'mib', label: 'Mebibytes (MiB, 1024²)', factorToBase: 1_048_576 },
      { id: 'gib', label: 'Gibibytes (GiB, 1024³)', factorToBase: 1_073_741_824 },
    ],
  },
  time: {
    label: 'Time',
    units: [
      { id: 's', label: 'Seconds (s)', factorToBase: 1 },
      { id: 'min', label: 'Minutes (min)', factorToBase: 60 },
      { id: 'h', label: 'Hours (h)', factorToBase: 3600 },
      { id: 'd', label: 'Days (d)', factorToBase: 86400 },
      { id: 'wk', label: 'Weeks (wk)', factorToBase: 604800 },
    ],
  },
};

const TEMP_UNITS = [
  { id: 'c', label: 'Celsius (°C)' },
  { id: 'f', label: 'Fahrenheit (°F)' },
  { id: 'k', label: 'Kelvin (K)' },
];

function convertTemperature(value: number, from: string, to: string): number {
  let celsius = value;
  if (from === 'f') celsius = (value - 32) * (5 / 9);
  else if (from === 'k') celsius = value - 273.15;

  if (to === 'c') return celsius;
  if (to === 'f') return celsius * (9 / 5) + 32;
  return celsius + 273.15;
}

function formatUnitValue(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n) > 0 && Math.abs(n) < 0.0001) return n.toExponential(4);
  return Number(n.toFixed(6)).toString();
}

export default function UnitConverterTool() {
  const [category, setCategory] = useState<CategoryKey>('length');
  const [valueStr, setValueStr] = useState('10');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');

  const unitList = useMemo(() => {
    if (category === 'temperature') return TEMP_UNITS;
    return LINEAR_CATEGORIES[category].units;
  }, [category]);

  const handleCategoryChange = (nextCat: CategoryKey) => {
    setCategory(nextCat);
    const list = nextCat === 'temperature' ? TEMP_UNITS : LINEAR_CATEGORIES[nextCat].units;
    setFromUnit(list[0].id);
    setToUnit(list[1]?.id || list[0].id);
  };

  const converted = useMemo(() => {
    const val = parseFloat(valueStr);
    if (!Number.isFinite(val)) return { valid: false as const, all: [] };

    if (category === 'temperature') {
      const result = convertTemperature(val, fromUnit, toUnit);
      const all = TEMP_UNITS.map((u) => ({
        id: u.id,
        label: u.label,
        value: convertTemperature(val, fromUnit, u.id),
      }));
      return { valid: true as const, result, all };
    }

    const units = LINEAR_CATEGORIES[category].units;
    const fromDef = units.find((u) => u.id === fromUnit) || units[0];
    const toDef = units.find((u) => u.id === toUnit) || units[1] || units[0];
    const baseVal = val * fromDef.factorToBase;
    const result = baseVal / toDef.factorToBase;
    const all = units.map((u) => ({
      id: u.id,
      label: u.label,
      value: baseVal / u.factorToBase,
    }));
    return { valid: true as const, result, all };
  }, [category, valueStr, fromUnit, toUnit]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'length', label: 'Length' },
            { id: 'weight', label: 'Weight' },
            { id: 'temperature', label: 'Temperature' },
            { id: 'area', label: 'Area' },
            { id: 'volume', label: 'Volume' },
            { id: 'speed', label: 'Speed' },
            { id: 'storage', label: 'Storage' },
            { id: 'time', label: 'Time' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleCategoryChange(tab.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              category === tab.id
                ? 'bg-blue-600 text-white dark:bg-blue-600'
                : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto_1fr] gap-3 items-end">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Value
            <input
              type="number"
              value={valueStr}
              onChange={(e) => setValueStr(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            From
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {unitList.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => {
              setFromUnit(toUnit);
              setToUnit(fromUnit);
            }}
            aria-label="Swap units"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            To
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {unitList.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4">
          <p className="text-xs font-medium text-blue-800 dark:text-blue-300">Converted Result</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {converted.valid ? formatUnitValue(converted.result) : '—'}{' '}
            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {unitList.find((u) => u.id === toUnit)?.label}
            </span>
          </p>
        </div>
      </div>

      {converted.valid && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            All Equivalent Units
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {converted.all.map((row) => (
              <div key={row.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span className="text-slate-600 dark:text-slate-400">{row.label}</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {formatUnitValue(row.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
