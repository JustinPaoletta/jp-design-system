// Fictional example data for Storybook and Showcase.
export const MUSEUM = {
  name: 'Riverbend Science Museum',
  event: 'Discovery Day',
  date: '2026-10-19',
  dateLabel: 'October 19, 2026',
  timeZone: 'America/New_York',
  hours: '10 a.m. to 6 p.m.',
  attendance: 784,
} as const;

export const MUSEUM_HOURS = [
  '10 a.m.',
  '11 a.m.',
  'Noon',
  '1 p.m.',
  '2 p.m.',
  '3 p.m.',
  '4 p.m.',
  '5 p.m.',
  '6 p.m.',
];

export const MUSEUM_VISIT_SERIES = [
  {
    id: 'galleries',
    label: 'Galleries',
    values: [32, 96, 156, 224, 300, 361, 410, 450, 470],
  },
  {
    id: 'labs',
    label: 'Labs',
    values: [18, 54, 96, 138, 182, 224, 263, 314, 314],
  },
];

export const MUSEUM_PROGRAMS = [
  {
    id: 'sky-morning',
    name: 'Saturn and its rings',
    room: 'Planetarium',
    time: '10:30 a.m.',
    booked: 62,
    capacity: 80,
    lead: 'Maya Chen',
  },
  {
    id: 'river-morning',
    name: 'Build a river bend',
    room: 'River Lab',
    time: '11 a.m.',
    booked: 18,
    capacity: 24,
    lead: 'Samira Reed',
  },
  {
    id: 'light-morning',
    name: 'Split a beam of light',
    room: 'Light Lab',
    time: '11:30 a.m.',
    booked: 24,
    capacity: 24,
    lead: 'Eli Torres',
  },
  {
    id: 'sky-midday',
    name: 'A tour of the night sky',
    room: 'Planetarium',
    time: '12:30 p.m.',
    booked: 74,
    capacity: 80,
    lead: 'Maya Chen',
  },
  {
    id: 'river-afternoon',
    name: 'Follow a grain of sand',
    room: 'River Lab',
    time: '1 p.m.',
    booked: 16,
    capacity: 24,
    lead: 'Samira Reed',
  },
  {
    id: 'light-afternoon',
    name: 'Make a colored shadow',
    room: 'Light Lab',
    time: '2 p.m.',
    booked: 20,
    capacity: 24,
    lead: 'Eli Torres',
  },
  {
    id: 'sky-afternoon',
    name: 'Saturn and its rings',
    room: 'Planetarium',
    time: '3 p.m.',
    booked: 80,
    capacity: 80,
    lead: 'Maya Chen',
  },
  {
    id: 'river-late',
    name: 'Build a river bend',
    room: 'River Lab',
    time: '4 p.m.',
    booked: 21,
    capacity: 24,
    lead: 'Samira Reed',
  },
  {
    id: 'sky-late',
    name: 'A tour of the night sky',
    room: 'Planetarium',
    time: '4:30 p.m.',
    booked: 69,
    capacity: 80,
    lead: 'Maya Chen',
  },
];

export const MUSEUM_ROOM_CHECKS = [
  {
    id: 'dome',
    name: 'Dome projection',
    room: 'Planetarium',
    lead: 'Maya Chen',
    status: 'Ready',
  },
  {
    id: 'aisles',
    name: 'Aisle lighting',
    room: 'Planetarium',
    lead: 'Eli Torres',
    status: 'Ready',
  },
  {
    id: 'stream',
    name: 'Stream table',
    room: 'River Lab',
    lead: 'Samira Reed',
    status: 'Ready',
  },
  {
    id: 'sample',
    name: 'Sediment samples',
    room: 'River Lab',
    lead: 'Samira Reed',
    status: 'Ready',
  },
  {
    id: 'prisms',
    name: 'Prism bench',
    room: 'Light Lab',
    lead: 'Eli Torres',
    status: 'Ready',
  },
  {
    id: 'shadows',
    name: 'Shadow wall',
    room: 'Light Lab',
    lead: 'Eli Torres',
    status: 'Needs review',
  },
];

export const MUSEUM_COLLECTION = [
  { name: 'Brass refractor', room: 'Planetarium' },
  { name: 'Meteorite fragment', room: 'Planetarium' },
  { name: 'Saturn model', room: 'Planetarium' },
  { name: 'Lunar map', room: 'Planetarium' },
  { name: 'Stream gauge', room: 'River Lab' },
  { name: 'Sandstone sample', room: 'River Lab' },
  { name: 'River mussel shell', room: 'River Lab' },
  { name: 'Watershed model', room: 'River Lab' },
  { name: 'Glass prism', room: 'Light Lab' },
  { name: 'Diffraction grating', room: 'Light Lab' },
  { name: 'Polarizing filter', room: 'Light Lab' },
  { name: 'Color wheel', room: 'Light Lab' },
];

export const MUSEUM_ACTIVITY = [
  {
    id: 'doors-open',
    title: 'Museum opens',
    timeLabel: '10 a.m.',
    dateTime: '2026-10-19T10:00:00-04:00',
    description: 'The galleries and welcome desk open for Discovery Day.',
  },
  {
    id: 'first-show',
    title: 'First planetarium show',
    timeLabel: '10:30 a.m.',
    dateTime: '2026-10-19T10:30:00-04:00',
    description: 'Maya Chen leads Saturn and its rings in the Planetarium.',
  },
  {
    id: 'river-demo',
    title: 'River Lab opens its stream table',
    timeLabel: '11 a.m.',
    dateTime: '2026-10-19T11:00:00-04:00',
    description:
      'Visitors build a river bend and observe how flowing water moves sand.',
  },
  {
    id: 'light-demo',
    title: 'Light Lab fills its first session',
    timeLabel: '11:30 a.m.',
    dateTime: '2026-10-19T11:30:00-04:00',
    description: 'All 24 seats are booked for Split a beam of light.',
  },
  {
    id: 'sold-out',
    title: 'Afternoon planetarium show fills',
    timeLabel: '3 p.m.',
    dateTime: '2026-10-19T15:00:00-04:00',
    description: 'All 80 seats are booked for the afternoon Saturn show.',
  },
  {
    id: 'doors-close',
    title: 'Discovery Day closes',
    timeLabel: '6 p.m.',
    dateTime: '2026-10-19T18:00:00-04:00',
    description:
      'The museum records 784 check-ins across the galleries and labs.',
  },
];

export function museumAnswer(question: string): string {
  if (/\bMaya(?:\s+Chen)?\b/i.test(question)) {
    const sessions = MUSEUM_PROGRAMS.filter(({ lead }) => lead === 'Maya Chen');
    return `Maya Chen leads Discovery Day programs in the Planetarium: ${sessions
      .map(({ name, time }) => `${name} at ${time}`)
      .join('; ')}`;
  }
  if (/\b(hours|open|close|closing|opening)\b/i.test(question))
    return `On Discovery Day, Riverbend Science Museum is open from ${MUSEUM.hours} Eastern time.`;
  if (
    /\b(access|accessible|accessibility|wheelchair|sensory)\b/i.test(question)
  )
    return 'Step-free routes connect the entrance, galleries, labs, and Planetarium. Ask at the welcome desk for a quiet space or an accessible seat.';
  if (/\b(planetarium|saturn|stars|sky)\b/i.test(question))
    return 'Saturn and its rings starts at 10:30 a.m. and 3 p.m. The night sky tour starts at 12:30 p.m. and 4:30 p.m.';
  if (/\b(river|water|sand|stream)\b/i.test(question))
    return 'The River Lab runs Build a river bend at 11 a.m. and 4 p.m. Follow a grain of sand starts at 1 p.m.';
  if (/\b(light|prism|shadow)\b/i.test(question))
    return 'The Light Lab runs Split a beam of light at 11:30 a.m. and Make a colored shadow at 2 p.m.';
  if (/\b(attendance|visitors|check-ins)\b/i.test(question))
    return `Discovery Day recorded ${MUSEUM.attendance} check-ins across the galleries and labs.`;
  if (/\b(schedule|programs|workshops|events|today)\b/i.test(question))
    return 'Discovery Day has nine programs across the Planetarium, River Lab, and Light Lab. The first show starts at 10:30 a.m.';
  return 'Ask about Discovery Day hours, accessibility, the Planetarium, River Lab, Light Lab, or attendance.';
}

export const MUSEUM_ARTWORK = {
  planetarium: {
    src: 'example-illustrations/science-museum/planetarium.webp',
    alt: 'An illustration of Saturn and its rings projected above a seated planetarium audience.',
    caption: 'Inside the Planetarium · AI-generated illustration',
  },
  riverLab: {
    src: 'example-illustrations/science-museum/river-lab.webp',
    alt: 'An illustration of an educator and visitors watching water flow through a river model.',
    caption: 'Exploring the stream table · AI-generated illustration',
  },
  maya: {
    src: 'example-illustrations/science-museum/maya-chen.webp',
    alt: 'An illustrated portrait of Maya Chen with round glasses and a teal overshirt.',
    caption: 'Maya Chen · AI-generated illustration',
  },
  samira: {
    src: 'example-illustrations/science-museum/samira-reed.webp',
    alt: 'An illustrated portrait of Samira Reed smiling in a cobalt blazer.',
    caption: 'Samira Reed · AI-generated illustration',
  },
  eli: {
    src: 'example-illustrations/science-museum/eli-torres.webp',
    alt: 'An illustrated portrait of Eli Torres with gray hair and a burgundy shirt.',
    caption: 'Eli Torres · AI-generated illustration',
  },
} as const;
