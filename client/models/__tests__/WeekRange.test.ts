/// <reference types="jest" />
import WeekRange from '../WeekRange';

describe('WeekRange', () => {
  it('displays 7 full days from Monday to Sunday', () => {
    // 2027-01-02 is Saturday
    const week = new WeekRange(new Date(2027, 0, 2));
    const days = week.days;

    expect(WeekRange.DAYS_SHOWN).toBe(7);
    expect(days).toHaveLength(7);
    expect(days.map(WeekRange.labelOf)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    expect(days[0]).toEqual(new Date(2026, 11, 28)); // Monday
    expect(days[6]).toEqual(new Date(2027, 0, 3));   // Sunday
  });

  it('includes weekend dates in the current week', () => {
    const saturday = new Date(2027, 0, 2);
    const sunday = new Date(2027, 0, 3);
    const week = new WeekRange(saturday);

    expect(week.days.some((d) => WeekRange.isSameDay(d, saturday))).toBe(true);
    expect(week.days.some((d) => WeekRange.isSameDay(d, sunday))).toBe(true);
  });

  it('generates recentDays as contiguous 7-day weeks ending on the anchor week Sunday', () => {
    const anchor = new Date(2027, 0, 2); // Saturday
    const days = WeekRange.recentDays(4, anchor);

    expect(days).toHaveLength(28);
    expect(WeekRange.labelOf(days[0])).toBe('Mon');
    expect(WeekRange.labelOf(days[days.length - 1])).toBe('Sun');
    expect(days[days.length - 1]).toEqual(new Date(2027, 0, 3));
    expect(days.some((d) => WeekRange.isSameDay(d, anchor))).toBe(true);

    // Every consecutive pair is exactly 1 calendar day apart
    for (let i = 1; i < days.length; i++) {
      const expected = new Date(days[i - 1]);
      expected.setDate(expected.getDate() + 1);
      expect(WeekRange.isSameDay(days[i], expected)).toBe(true);
    }
  });

  it('navigates previous and next weeks by 7 days', () => {
    const week = new WeekRange(new Date(2027, 0, 2));
    expect(week.previous().start).toEqual(new Date(2026, 11, 21));
    expect(week.next().start).toEqual(new Date(2027, 0, 4));
  });
});
