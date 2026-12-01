import {
  MUSEUM,
  MUSEUM_HOURS,
  MUSEUM_PROGRAMS,
  MUSEUM_VISIT_SERIES,
  museumAnswer,
} from './science-museum.example';

describe('Science museum examples', () => {
  it('reconciles the visit chart with the Discovery Day total', () => {
    expect(
      MUSEUM_VISIT_SERIES.every(
        (series) => series.values.length === MUSEUM_HOURS.length,
      ),
    ).toBe(true);
    const total = MUSEUM_VISIT_SERIES.reduce(
      (sum, series) => sum + series.values[series.values.length - 1],
      0,
    );
    expect(total).toBe(MUSEUM.attendance);
  });

  it('keeps every program within its capacity', () => {
    expect(new Set(MUSEUM_PROGRAMS.map((program) => program.id)).size).toBe(
      MUSEUM_PROGRAMS.length,
    );
    expect(
      MUSEUM_PROGRAMS.every(
        ({ booked, capacity }) => booked > 0 && booked <= capacity,
      ),
    ).toBe(true);
  });

  it.each([
    ['When do you open?', MUSEUM.hours],
    ['Who is Maya Chen?', 'Saturn and its rings at 10:30 a.m.'],
    ['When is Maya on the schedule?', 'A tour of the night sky at 4:30 p.m.'],
    ['What happens in the Planetarium?', '10:30 a.m. and 3 p.m.'],
    ['When can I see the River Lab?', '11 a.m. and 4 p.m.'],
    ['Is the museum wheelchair accessible?', 'Step-free routes'],
    ['Is the Light Lab open for workshops?', MUSEUM.hours],
    ['What do we do in the Light Lab?', 'Make a colored shadow'],
    ['How many visitors came?', String(MUSEUM.attendance)],
    ['What is on the schedule?', 'nine programs'],
    ['Is there parking nearby?', 'Ask about Discovery Day'],
  ])('answers %s from the sample information', (question, text) => {
    expect(museumAnswer(question)).toContain(text);
  });
});
