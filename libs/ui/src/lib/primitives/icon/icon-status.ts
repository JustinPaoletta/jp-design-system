import {
  accent,
  body,
  circle,
  compound,
  glyph,
  ink,
  interior,
  line,
  rect,
} from './icon-geometry';

const rim = body(circle(8, 8, 6.1));
const medallion = circle(8, 8, 6.95);
const tick = 'M4.85 8.05 7 10.2l4.15-4.35';
const tickHole = 'M4.1 8.05 5.35 6.8 7 8.5l3.65-3.85 1.25 1.2L7 11.05Z';
const alertDot = circle(8, 11.7, 0.87);
const star =
  'M8 1.65 9.95 5.7l4.45.65-3.2 3.1.75 4.4L8 11.8l-3.95 2.05.75-4.4-3.2-3.1 4.45-.65Z';
const heart =
  'M8 13.6C6.9 12.65 1.55 8.9 1.55 5.6c0-3.75 4.4-4.85 6.45-1.8 2.05-3.05 6.45-1.95 6.45 1.8 0 3.3-5.35 7.05-6.45 8Z';
const mark =
  'M3.65 13.85V3.15q0-1.15 1.15-1.15h6.4q1.15 0 1.15 1.15v10.7L8 10.85Z';
const tack =
  'M8.55 2.55 10 1.1l4.9 4.9-1.45 1.45-1.05-.6-2.7 2.7.25 2.7-.85.85-6.2-6.2.85-.85 2.7.25 2.7-2.7Z';
const head = circle(8, 4.35, 2.55);
const shoulders = 'M2.4 13.8q.2-4.55 5.6-4.55t5.6 4.55Z';
const lockBody = rect(2.95, 7.15, 10.1, 6.9, 1.45);
const keyhole = 'M7.25 10.6a1.07 1.07 0 1 1 1.5 0v1.4h-1.5Z';
const solidCase = compound(rect(2.15, 6.85, 11.7, 7.95, 1.65), keyhole);
const shackle = 'M4.85 7.1V5.2a3.15 3.15 0 0 1 6.3 0v1.9';
const solidShackle =
  'M3.95 7.2v-2a4.05 4.05 0 1 1 8.1 0v2h-1.9v-2a2.15 2.15 0 0 0-4.3 0v2Z';
const shield =
  'M8 1.65q2.5 1.65 5.55 1.9v3.6q0 4.85-5.55 7.2-5.55-2.35-5.55-7.2v-3.6Q5.5 3.3 8 1.65Z';
const globeRim = circle(8, 8, 6.25);
const meridian = 'M8 1.75C4.5 4.75 4.5 11.25 8 14.25c3.5-3 3.5-9.5 0-12.5Z';
const cal = rect(2, 3.3, 12, 10.95, 1.55);
const dates = compound(circle(6.1, 10.7, 1), circle(9.9, 10.7, 1));
const tray = 'M2.05 9.75v2.8q0 1.25 1.25 1.25h9.4q1.25 0 1.25-1.25v-2.8';
const solidTray =
  'M1.25 9.6h2.15v2.8h9.2V9.6h2.15v3.45q0 1.45-1.45 1.45H2.7q-1.45 0-1.45-1.45Z';

export const status = {
  info: glyph(
    compound(medallion, circle(8, 4.75, 1), rect(7.1, 7.15, 1.8, 5, 0.85)),
    rim,
    accent(ink(circle(8, 4.9, 0.94))),
    accent(line('M8 7.65v3.8')),
  ),
  warning: glyph(
    compound(
      'M6.85 2q1.15-1.95 2.3 0l5.9 10.6q.95 1.75-1.05 1.75H2q-2 0-1.05-1.75Z',
      rect(7.15, 5.25, 1.7, 4.6, 0.8),
      alertDot,
    ),
    body(
      'M7.15 2.7q.85-1.55 1.7 0l5.45 9.8q.65 1.25-.8 1.25h-11q-1.45 0-.8-1.25Z',
    ),
    accent(line('M8 5.8v3.3')),
    accent(ink(alertDot)),
  ),
  'check-circle': glyph(compound(medallion, tickHole), rim, accent(line(tick))),
  error: glyph(
    compound(
      medallion,
      'M5.55 4.45 8 6.9l2.45-2.45 1.1 1.1L9.1 8l2.45 2.45-1.1 1.1L8 9.1l-2.45 2.45-1.1-1.1L6.9 8 4.45 5.55Z',
    ),
    rim,
    accent(line('M5.65 5.65l4.7 4.7m0-4.7-4.7 4.7')),
  ),
  bell: glyph(
    [
      'M1.45 11.65q2-2.3 2-5.25a4.55 4.55 0 0 1 9.1 0q0 2.95 2 5.25.45.65-.45.65H1.9q-.9 0-.45-.65Z',
      'M5.85 13.2h4.3a2.2 2.2 0 0 1-4.3 0Z',
    ],
    body('M2.05 11.4q2-2.15 2-5.15a3.95 3.95 0 0 1 7.9 0q0 3 2 5.15Z'),
    accent(line('M6.25 12.9a1.85 1.85 0 0 0 3.5 0')),
  ),
  star: glyph(
    'M7.45 1.35q.55-1.1 1.1 0l1.95 4.05 4.45.65q.9.15.25.8l-3.3 3.2.8 4.45q.15.85-.65.45L8 12.8l-4.05 2.15q-.8.4-.65-.45l.8-4.45-3.3-3.2q-.65-.65.25-.8l4.45-.65Z',
    interior(body(star)),
  ),
  help: glyph(
    compound(
      medallion,
      'M4.8 5.65c.15-3.9 6.55-4.05 6.55.05 0 2.35-2.55 2.75-2.55 4.15H7.05c0-2.5 2.45-2.7 2.45-4.15 0-1.75-2.8-1.7-2.9.15Z',
      circle(8, 12, 1),
    ),
    rim,
    accent(
      line('M5.85 5.85c.15-2.7 4.55-2.65 4.55-.05 0 1.95-2.4 2.05-2.4 3.65'),
    ),
    accent(ink(circle(8, 11.9, 0.9))),
  ),
  heart: glyph(
    'M8 14.55C6 13.1.85 9.2.85 5.6c0-4.15 4.6-5.55 7.15-2.45 2.55-3.1 7.15-1.7 7.15 2.45 0 3.6-5.15 7.5-7.15 8.95Z',
    interior(body(heart)),
  ),
  bookmark: glyph(
    'M3 14.9V2.85q0-1.5 1.5-1.5h7q1.5 0 1.5 1.5V14.9l-5-3.05Z',
    interior(body(mark)),
  ),
  pin: glyph(
    [
      'M8.1 2.4 10 .55 15.45 6l-1.85 1.9-1.1-.6-2.35 2.35.25 2.8-1.25 1.25-6.85-6.85L3.55 5.6l2.8.25L8.7 3.5Z',
      'M5.55 9.15l1.3 1.3-5.7 4.7Z',
    ],
    line('M6 10 1.8 14.2'),
    interior(body(tack)),
  ),
  user: glyph(
    [circle(8, 4.2, 3.15), 'M1.55 14.5q.15-5.55 6.45-5.55t6.45 5.55Z'],
    body(shoulders),
    interior(body(head)),
  ),
  users: glyph(
    [
      circle(5.65, 4.7, 2.7),
      'M.85 14.1q.15-5.5 4.8-5.5t4.8 5.5Z',
      'M9.3 2.9a2.6 2.6 0 1 1 0 3.7q1-1.85 0-3.7Zm.05 5.55q5.45-.9 5.8 5.65h-3.4q.05-3.75-2.4-5.65Z',
    ],
    accent(line('M10 2.7a2.3 2.3 0 1 1-.05 4.2')),
    accent(line('M10.65 9q3.5.25 3.8 4.45')),
    body(circle(5.6, 4.8, 2.4)),
    body('M1.5 13.5q.2-4.65 4.15-4.65T9.8 13.5Z'),
  ),
  lock: glyph(
    [solidShackle, solidCase],
    accent(line(shackle)),
    body(lockBody),
    ink(keyhole),
  ),
  unlock: glyph(
    [
      'M3.95 7.2v-2a4.05 4.05 0 0 1 8.05-.6l-1.85.35a2.15 2.15 0 0 0-4.3.25v2Z',
      solidCase,
    ],
    accent(line('M4.85 7.1V5.2a3.15 3.15 0 0 1 6.25-.55')),
    body(lockBody),
    ink(keyhole),
  ),
  shield: glyph(
    compound(
      'M8 .95q2.75 1.85 6.25 2v4.2q0 5.35-6.25 8-6.25-2.65-6.25-8v-4.2Q5.25 2.8 8 .95Z',
      tickHole,
    ),
    body(shield),
    accent(line(tick)),
  ),
  key: glyph(
    compound(
      'M6.85 7.45a4.25 4.25 0 1 1 2.15 2.1L7.8 10.8H6.15v1.7H4.5v1.8H1.25v-2.15Z',
      circle(11.1, 4.9, 1.45),
    ),
    accent(line('M7.65 7.9 1.85 13.7v.35h2.4v-1.9H6.1v-1.8h1.5l1.5-1.5')),
    body(circle(10.65, 5.5, 3.45)),
  ),
  mail: glyph(
    compound(
      rect(1, 2.7, 14, 10.6, 1.6),
      'M2.3 4.1 8 8.25l5.7-4.15v1.95L8 10.15l-5.7-4.1Z',
    ),
    body(rect(1.85, 3.45, 12.3, 9.1, 1.1)),
    accent(line('M2.3 4.15 8 8.55l5.7-4.4')),
  ),
  message: glyph(
    compound(
      'M3.05 1.8h9.9q1.95 0 1.95 1.95v6.5q0 1.95-1.95 1.95H7.4l-4.7 3.1v-3.15q-1.6-.25-1.6-1.9v-6.5q0-1.95 1.95-1.95Z',
      rect(4.15, 4.65, 7.7, 1.55, 0.7),
      rect(4.15, 7.9, 5.25, 1.55, 0.7),
    ),
    body(
      'M3.65 2.65h8.7q1.75 0 1.75 1.75v5.25q0 1.75-1.75 1.75h-5.1L3.6 13.85V11.4q-1.7 0-1.7-1.75V4.4q0-1.75 1.75-1.75Z',
    ),
    accent(line('M4.85 5.6h6.3m-6.3 2.9h4.1')),
  ),
  phone: glyph(
    'M2.25 1.45h2.7L7 5.5 5.55 7.15q1.2 2.05 3.3 3.3L10.5 9l4.05 2.05v2.7q0 1.05-1.3 1.05C7.45 14.3 1.7 8.55 1.2 2.75q0-1.3 1.05-1.3Z',
    interior(
      body(
        'M2.85 2.05h1.8L6.5 5.4 5.1 7q1.4 2.55 3.9 3.9l1.6-1.4 3.35 1.85v1.8q0 .95-1 .85C7.45 13.4 2.6 8.55 2 3.05q-.1-1 .85-1Z',
      ),
    ),
  ),
  globe: glyph(
    [
      compound(circle(8, 8, 7), circle(8, 8, 5.15)),
      'M7.35 1.6h1.3c3.7 3.5 3.7 9.3 0 12.8h-1.3c-3.7-3.5-3.7-9.3 0-12.8ZM8 3.1c-2.15 3.25-2.15 6.55 0 9.8 2.15-3.25 2.15-6.55 0-9.8Z',
      rect(1.5, 7.2, 13, 1.6),
    ],
    body(globeRim),
    line('M1.95 8h12.1'),
    accent(line(meridian)),
  ),
  'map-pin': glyph(
    compound(
      'M8 15.2C6.4 13.65 2.4 9.4 2.4 6.35a5.6 5.6 0 0 1 11.2 0c0 3.05-4 7.3-5.6 8.85Z',
      circle(8, 6.2, 2.1),
    ),
    body(
      'M8 14.1q-4.75-5.05-4.75-7.75a4.75 4.75 0 0 1 9.5 0Q12.75 9.05 8 14.1Z',
    ),
    interior(body(circle(8, 6.2, 1.65))),
  ),
  calendar: glyph(
    [
      compound(
        rect(1.15, 2.95, 13.7, 11.8, 1.75),
        rect(2.95, 7.35, 10.1, 5.85, 0.6),
      ),
      compound(rect(4.4, 1, 1.9, 4.75, 0.85), rect(9.7, 1, 1.9, 4.75, 0.85)),
      dates,
    ],
    interior(
      body(cal, rect(2, 3.3, 12, 10.95, 1.95)),
      'M2 7V4.85Q2 3.3 3.55 3.3h8.9Q14 3.3 14 4.85V7Z',
    ),
    line('M2.15 7h11.7'),
    line('M5.3 1.6v3.15m5.4-3.15v3.15'),
    ink(dates),
  ),
  clock: glyph(
    compound(medallion, 'M4.95 4.6 6.45 3.85l2.1 3.65 3.75-.5.25 1.7L7.6 9.4Z'),
    rim,
    accent(line('M5.95 4.65 8.15 8.5l3.9-.55')),
  ),
  download: glyph(
    [solidTray, 'M6.8 1.25h2.4v5.1h2.95L8 11 3.85 6.35H6.8Z'],
    line(tray),
    accent(line('M8 1.85v8.3M4.75 6.9 8 10.15l3.25-3.25')),
  ),
  upload: glyph(
    [solidTray, 'M6.8 10.35h2.4v-5.1h2.95L8 .95 3.85 5.25H6.8Z'],
    line(tray),
    accent(line('M8 10.15v-8.3M4.75 5.1 8 1.85l3.25 3.25')),
  ),
};
