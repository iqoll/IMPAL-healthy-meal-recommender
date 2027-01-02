/**
 * Model satu minggu penuh (7 hari, Senin–Minggu) untuk day picker.
 */
export default class WeekRange {
  static readonly DAYS_SHOWN = 7;
  static readonly DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  readonly start: Date;

  constructor(anyDateInWeek: Date) {
    const d = WeekRange.startOfDay(anyDateInWeek);
    const offsetFromMonday = (d.getDay() + 6) % 7; // Mon=0 ... Sun=6
    d.setDate(d.getDate() - offsetFromMonday);
    this.start = d;
  }

  static startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  static isSameDay(a: Date, b: Date): boolean {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  static isFuture(date: Date): boolean {
    return WeekRange.startOfDay(date).getTime() > WeekRange.startOfDay(new Date()).getTime();
  }

  /** Label hari (Mon, Tue, ...) untuk sebuah tanggal. */
  static labelOf(date: Date): string {
    return WeekRange.DAY_LABELS[(date.getDay() + 6) % 7];
  }

  get days(): Date[] {
    return Array.from({ length: WeekRange.DAYS_SHOWN }, (_, i) => {
      const d = new Date(this.start);
      d.setDate(d.getDate() + i);
      return d;
    });
  }

  next(): WeekRange {
    const d = new Date(this.start);
    d.setDate(d.getDate() + 7);
    return new WeekRange(d);
  }

  previous(): WeekRange {
    const d = new Date(this.start);
    d.setDate(d.getDate() - 7);
    return new WeekRange(d);
  }

  /** Minggu berikutnya tidak boleh dibuka kalau hari pertamanya sudah di masa depan. */
  get hasNext(): boolean {
    return !WeekRange.isFuture(this.next().start);
  }

  /**
   * Daftar tanggal beberapa minggu penuh (Senin–Minggu) untuk day picker yang bisa di-scroll,
   * berakhir pada minggu dari anchorDate.
   */
  static recentDays(weeks = 12, anchorDate: Date = new Date()): Date[] {
    const count = Math.max(1, weeks);
    const currentWeek = new WeekRange(anchorDate);
    const firstStart = new Date(currentWeek.start);
    firstStart.setDate(firstStart.getDate() - (count - 1) * WeekRange.DAYS_SHOWN);
    const totalDays = count * WeekRange.DAYS_SHOWN;
    return Array.from({ length: totalDays }, (_, i) => {
      const d = new Date(firstStart);
      d.setDate(d.getDate() + i);
      return d;
    });
  }
}