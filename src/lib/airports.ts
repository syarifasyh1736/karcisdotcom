export type Airport = {
  code: string;
  city: string;
  name: string;
  country: string;
  timeZone: string;
  tzLabel: string;
};

export const AIRPORTS: Airport[] = [
  {
    code: 'CGK',
    city: 'Jakarta',
    name: 'Soekarno-Hatta International Airport',
    country: 'Indonesia',
    timeZone: 'Asia/Jakarta',
    tzLabel: 'WIB',
  },
  {
    code: 'DPS',
    city: 'Denpasar',
    name: 'Ngurah Rai International Airport',
    country: 'Indonesia',
    timeZone: 'Asia/Makassar',
    tzLabel: 'WITA',
  },
  {
    code: 'SUB',
    city: 'Surabaya',
    name: 'Juanda International Airport',
    country: 'Indonesia',
    timeZone: 'Asia/Jakarta',
    tzLabel: 'WIB',
  },
  {
    code: 'SIN',
    city: 'Singapore',
    name: 'Singapore Changi Airport',
    country: 'Singapore',
    timeZone: 'Asia/Singapore',
    tzLabel: 'SGT',
  },
  {
    code: 'KUL',
    city: 'Kuala Lumpur',
    name: 'Kuala Lumpur International Airport',
    country: 'Malaysia',
    timeZone: 'Asia/Kuala_Lumpur',
    tzLabel: 'MYT',
  },
];

const airportMap = new Map(AIRPORTS.map((airport) => [airport.code.toUpperCase(), airport]));

export function getAirport(code: string | undefined | null): Airport | undefined {
  return code ? airportMap.get(code.toUpperCase()) : undefined;
}

export function cityOf(code: string | undefined | null): string {
  return getAirport(code)?.city ?? code ?? '—';
}

export function timeZoneOf(code: string | undefined | null): string {
  return getAirport(code)?.timeZone ?? 'Asia/Jakarta';
}

export function tzLabelOf(code: string | undefined | null): string {
  return getAirport(code)?.tzLabel ?? 'WIB';
}

export type DemoRoute = {
  origin: string;
  destination: string;
  date: string;
  label: string;
  note: string;
};

/**
 * Jadwal bawaan seed backend berlangsung pada 20–21 Desember 2026.
 * Rute demo ini membuat data bawaan tetap mudah dijelajahi dari UI.
 */
export const DEMO_ROUTES: DemoRoute[] = [
  { origin: 'CGK', destination: 'DPS', date: '2026-12-20', label: 'Jakarta → Bali', note: '20 Des 2026' },
  { origin: 'DPS', destination: 'CGK', date: '2026-12-20', label: 'Bali → Jakarta', note: '20 Des 2026' },
  { origin: 'CGK', destination: 'SUB', date: '2026-12-20', label: 'Jakarta → Surabaya', note: '20 Des 2026' },
  { origin: 'CGK', destination: 'SIN', date: '2026-12-21', label: 'Jakarta → Singapura', note: '21 Des 2026' },
  { origin: 'SUB', destination: 'DPS', date: '2026-12-21', label: 'Surabaya → Bali', note: '21 Des 2026' },
];

export const DEFAULT_SEARCH = {
  origin: 'CGK',
  destination: 'DPS',
  date: '2026-12-20',
  passengers: 1,
  cabinClass: 'ECONOMY' as const,
};

export const AIRLINES: Record<string, string> = {
  GA: 'Garuda Indonesia',
  ID: 'Batak Air',
  JT: 'Lion Air',
  QG: 'Citilink',
};

export function airlineName(code: string): string {
  return AIRLINES[code.toUpperCase()] ?? code.toUpperCase();
}
