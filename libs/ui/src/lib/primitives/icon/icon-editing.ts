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
import { magnifier } from './icon-navigation';

const disk =
  'M3.45 2h7.15L14 5.4v7.15Q14 14 12.55 14h-9.1Q2 14 2 12.55v-9.1Q2 2 3.45 2Z';
const gearRim =
  'M6.95 1.65h2.1l.34 1.48 1.12.46 1.29-.82 1.48 1.48-.82 1.29.46 1.12 1.43.29v2.1l-1.43.34-.46 1.12.82 1.29-1.48 1.48-1.29-.82-1.12.46-.34 1.43h-2.1l-.34-1.43-1.12-.46-1.29.82-1.48-1.48.82-1.29-.46-1.12-1.43-.34v-2.1l1.43-.29.46-1.12-.82-1.29L4.2 2.77l1.29.82 1.12-.46Z';
const fold = 'M9.05 1.65v3.9h3.9';
const page =
  'M4.35 1.65h4.7l3.9 3.9v7.5q0 1.3-1.3 1.3h-7.3q-1.3 0-1.3-1.3V2.95q0-1.3 1.3-1.3Z';
const paperSolid =
  'M4.1 1.05H9.4l4.2 4.2V13.4q0 1.55-1.55 1.55H4.1q-1.55 0-1.55-1.55V2.6q0-1.55 1.55-1.55Z';
const foldHole = 'M9 2.7v3h3Z';
const folderBack = 'M1.75 11.75V4.2q0-1.4 1.4-1.4H6.5L8 4.75h4.6q1.4 0 1.4 1.4';
const folder = folderBack + 'v5.6q0 1.4-1.4 1.4H3.15q-1.4 0-1.4-1.4Z';
const folderFront =
  'M1.85 12.05 3.8 7.2h10.65l-2.05 5.25q-.28.7-1.1.7H2.65q-1.1 0-.8-1.1Z';

function more(vertical: boolean) {
  const dot = (p: number, r: number) =>
    vertical ? circle(8, p, r) : circle(p, 8, r);
  return glyph(
    compound(dot(3.1, 1.65), dot(8, 1.65), dot(12.9, 1.65)),
    ink(compound(dot(3.1, 1.35), dot(12.9, 1.35))),
    accent(ink(dot(8, 1.35))),
  );
}
const shareDots = compound(
  circle(3.3, 8, 1.7),
  circle(12.25, 3.25, 1.7),
  circle(12.25, 12.75, 1.7),
);
const sliderDots = compound(
  circle(10.25, 3.5, 1.45),
  circle(5.15, 8, 1.45),
  circle(9, 12.5, 1.45),
);
const sliderRails =
  'M1.9 3.5H8.8m2.9 0h2.4M1.9 8h1.8m2.9 0h7.5M1.9 12.5h5.65m2.9 0h3.65';
const topSlot = 'M5.2 2v3.55h5.1V2.2';
const labelSlot = 'M4.8 13.7V9.1h6.4v4.6';
const bottomTray =
  'M4.4 11.35H1.6V7.2q0-1.6 1.6-1.6h9.6q1.6 0 1.6 1.6v4.15h-2.8';
const output = rect(4.4, 9.7, 7.2, 4.3, 0.45);

export const editing = {
  edit: glyph(
    [
      'M1.4 14.55l1.12-4.65 7.23-7.23 3.58 3.58-7.23 7.23Z',
      'M10.7 1.72q1.55-1.5 2.88-.15l.85.85q1.3 1.35-.15 2.88Z',
    ],
    body(
      'M2 13.95l.95-4.25 7.75-7.75q.75-.75 1.55.05l1.75 1.75q.8.8.05 1.55L6.3 13.05Z',
    ),
    accent(line('M9.65 3l3.35 3.35')),
  ),
  trash: glyph(
    [
      compound(
        'M3.3 6.15h9.4l-.7 6.95q-.1 1.5-1.6 1.5H5.6q-1.5 0-1.6-1.5Z',
        rect(5.85, 7.55, 1.4, 4.9, 0.65),
        rect(8.75, 7.55, 1.4, 4.9, 0.65),
      ),
      compound(
        'M1.45 3.7h3.4v-.8q0-1.65 1.65-1.65h3q1.65 0 1.65 1.65v.8h3.4v1.6H1.45Z',
        rect(6.5, 2.65, 3, 1.2, 0.25),
      ),
    ],
    body('M3.35 4.7h9.3l-.75 8q-.12 1.3-1.45 1.3h-4.9q-1.33 0-1.45-1.3Z'),
    line('M1.85 4.5h12.3M6.4 7.1l.2 4.2m3-4.2-.2 4.2'),
    accent(line('M5.5 4.15V3.1q0-1.1 1.1-1.1h2.8q1.1 0 1.1 1.1v1.05')),
  ),
  save: glyph(
    compound(
      'M3 1.25h8l3.75 3.85v7.95q0 1.7-1.7 1.7H3q-1.75 0-1.75-1.7V3q0-1.75 1.75-1.75Z',
      rect(5.15, 2.55, 4.95, 2.8, 0.35),
      rect(4.55, 8.65, 6.9, 4.45, 0.65),
    ),
    body(disk),
    accent(line(topSlot)),
    line(labelSlot),
  ),
  undo: glyph(
    'M6.25 1.9 1 6.95l5.25 4.65 1.3-1.5-2.45-2.2h3.1q5.5 0 4.15 6.1l2.1.35q1.7-8.55-6.25-8.55H5.1L7.6 3.35Z',
    accent(line('M6.1 3 2.15 6.75 6.1 10.4M2.45 6.75h5.9q6.75 0 5.35 6.5')),
  ),
  redo: glyph(
    'M9.75 1.9 15 6.95l-5.25 4.65-1.3-1.5 2.45-2.2H7.8q-5.5 0-4.15 6.1l-2.1.35Q-.15 5.8 7.8 5.8h3.1L8.4 3.35Z',
    accent(line('M9.9 3l3.95 3.75-3.95 3.65m3.65-3.65h-5.9q-6.75 0-5.35 6.5')),
  ),
  refresh: glyph(
    'M10.8 2.3q1.2.6 2.1 1.6l1.75-1.7v5.35H9.2l2.15-2.1a4.65 4.65 0 1 0 1 5.05l2 .75A6.8 6.8 0 1 1 10.8 2.3Z',
    line('M13.55 9.75a5.75 5.75 0 1 1-.9-5.15'),
    accent(line('M13.3 2.15v4H9.25')),
  ),
  print: glyph(
    [
      rect(4.2, 1.3, 7.6, 3.1, 0.65),
      'M2.55 5.4h10.9q1.45 0 1.45 1.5v4.1q0 1.35-1.4 1.35h-.9v-3.8H3.4v3.8h-.9q-1.4 0-1.4-1.35V6.9q0-1.5 1.45-1.5Z',
      rect(4.65, 9.85, 6.7, 4.85, 0.6),
    ],
    line('M4.4 5.4V1.9h7.2v3.5'),
    line(bottomTray),
    accent(body(output)),
  ),
  share: glyph(
    [
      'M4.2 6.5 10.65 3l.8 1.5L5 8Zm.8 1.5 6.45 3.5-.8 1.5L4.2 9.5Z',
      compound(
        circle(3.3, 8, 2.4),
        circle(12.25, 3.25, 2.35),
        circle(12.25, 12.75, 2.35),
      ),
    ],
    line('M4.85 7.15 10.7 4.1M4.85 8.85l5.85 3.05'),
    interior(body(shareDots)),
  ),
  copy: glyph(
    [
      'M3.1 1.4h6.5q1.75 0 1.75 1.75v.65H6.2q-2.4 0-2.4 2.4v5.05h-.7q-1.75 0-1.75-1.75V3.15q0-1.75 1.75-1.75Z',
      rect(5.1, 5.1, 9.55, 9.55, 1.6),
    ],
    accent(
      line(
        'M3.65 10.55h-.2q-1.45 0-1.45-1.45V3.5Q2 2 3.5 2h5.6q1.45 0 1.45 1.45v.2',
      ),
    ),
    body(rect(5.65, 5.65, 8.35, 8.35, 1.25)),
  ),
  clipboard: glyph(
    [
      'M4.1 3.2h.45v1.1q0 1.7 1.75 1.7h3.4q1.75 0 1.75-1.7V3.2h.45q1.75 0 1.75 1.75v8q0 1.7-1.75 1.7H4.1q-1.75 0-1.75-1.7v-8q0-1.75 1.75-1.75Z',
      rect(5.75, 1.25, 4.5, 3.5, 0.95),
    ],
    body(
      'M5.45 3.5H4.4Q3 3.5 3 4.95v7.75q0 1.4 1.4 1.4h7.2q1.4 0 1.4-1.4V4.95q0-1.45-1.4-1.45h-1.05',
    ),
    interior(body(rect(5.45, 1.9, 5.1, 3.4, 0.8))),
  ),
  filter: glyph(
    'M1.35 2.1h13.3q.6 0 .25.55L9.6 9.05v4.65l-3.2 1V9.05L1.1 2.65q-.35-.55.25-.55Z',
    interior(
      body(
        'M1.9 2.8h12.2L9.35 8.65v4.2l-2.7.9v-5.1Z',
        'M2.55 2.8h10.9q.7 0 .28.6L9.65 8.3q-.3.4-.3.85v3.7l-2.7.9v-4.6q0-.45-.3-.85L2.27 3.4q-.42-.6.28-.6Z',
      ),
      'M6.55 8.5h2.9l-.1 4.35-2.7.9Z',
    ),
  ),
  sort: glyph(
    [
      'M4.55 1.35.95 5.15l1.3 1.25L3.7 4.85v8.85h1.85V4.85L7 6.4l1.25-1.25Z',
      'M11.45 14.65l3.6-3.8-1.3-1.25-1.45 1.55V2.3h-1.85v8.85L9 9.6l-1.25 1.25Z',
    ],
    line('M4.65 13.3V2.35L1.8 5.25m2.85-2.9 2.85 2.9'),
    accent(line('M11.35 2.7v10.95l-2.85-2.9m2.85 2.9 2.85-2.9')),
  ),
  settings: glyph(
    compound(gearRim, circle(8, 8, 2.75)),
    interior(body(compound(gearRim, circle(8, 8, 2.2)))),
  ),
  sliders: glyph(
    [
      compound(
        rect(1.2, 2.65, 13.6, 1.7, 0.85),
        rect(1.2, 7.15, 13.6, 1.7, 0.85),
        rect(1.2, 11.65, 13.6, 1.7, 0.85),
      ),
      compound(
        circle(10.25, 3.5, 2.05),
        circle(5.15, 8, 2.05),
        circle(9, 12.5, 2.05),
      ),
    ],
    line(sliderRails),
    interior(body(sliderDots)),
  ),
  'more-horizontal': more(false),
  'more-vertical': more(true),
  'zoom-in': magnifier('in'),
  'zoom-out': magnifier('out'),
  expand: glyph(
    'M1.5 1.5h5V3.6H3.6v2.9H1.5ZM14.5 1.5v5h-2.1V3.6H9.5V1.5ZM1.5 14.5v-5h2.1v2.9h2.9v2.1Zm13 0h-5v-2.1h2.9V9.5h2.1Z',
    accent(line('M2.65 6V2.65H6m4 0h3.35V6M2.65 10v3.35H6m4 0h3.35V10')),
  ),
  minimize: glyph(
    'M1.15 4.15h3v-3H6.1V6.1H1.15ZM9.9 1.15h1.95v3h3V6.1H9.9ZM1.15 9.9H6.1v4.95H4.15v-3h-3ZM9.9 9.9h4.95v1.95h-3v3H9.9Z',
    accent(
      line(
        'M1.65 5.25h3.6v-3.6m5.5 0v3.6h3.6m-12.7 5.5h3.6v3.6m5.5 0v-3.6h3.6',
      ),
    ),
  ),
  file: glyph(
    compound(
      paperSolid,
      foldHole,
      rect(5.05, 8, 5.9, 1.45, 0.65),
      rect(5.05, 11, 5.9, 1.45, 0.65),
    ),
    body(page),
    accent(line(fold)),
    line('M5.55 8.65h4.9m-4.9 3h4.9'),
  ),
  'file-add': glyph(
    compound(paperSolid, foldHole, 'M7.2 7H8.8v2h2v1.6h-2v2H7.2v-2h-2V9h2Z'),
    body(page),
    line(fold),
    accent(line('M8 7.55v4.5M5.75 9.8h4.5')),
  ),
  'file-download': glyph(
    compound(
      paperSolid,
      foldHole,
      'M7.2 6.9h1.6v3.2l1.15-1.15 1.1 1.15L8 13.2l-3.05-3.1 1.1-1.15 1.15 1.15Z',
    ),
    body(page),
    line(fold),
    accent(line('M8 7.4v4.85m-2.15-2.2L8 12.25l2.15-2.2')),
  ),
  folder: glyph(
    'M1.2 4q0-1.85 1.85-1.85h3.8l1.5 1.95h4.6q1.85 0 1.85 1.85v6.1q0 1.85-1.85 1.85h-9.9q-1.85 0-1.85-1.85Z',
    interior(
      body(
        folder,
        'M1.75 11.6V4.4q0-1.6 1.6-1.6h2.6q.55 0 .85.4l.85 1.1q.35.45.95.45h3.8q1.6 0 1.6 1.6v5.25q0 1.55-1.55 1.55H3.3q-1.55 0-1.55-1.55Z',
      ),
      'M1.75 6.15V4.2q0-1.4 1.4-1.4H6.5L8 4.75h4.6q1.4 0 1.4 1.4Z',
    ),
  ),
  'folder-open': glyph(
    [
      'M1.2 12.1V4q0-1.85 1.85-1.85h3.8l1.5 1.95h4.35q.95 0 1.35 1.25H4.6q-1.2 0-1.65 1.15Z',
      'M2.25 13.1l2.4-6.35h10.4l-2.3 6.05q-.4 1.1-1.55 1.1H2.8q-.8 0-.55-.8Z',
    ],
    line(folderBack),
    interior(body(folderFront)),
  ),
};
