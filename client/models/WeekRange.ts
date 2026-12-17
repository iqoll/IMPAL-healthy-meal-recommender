/**
 * Model satu minggu untuk day picker (Senin sebagai awal minggu).
 * Ubah DAYS_SHOWN jadi 7 kalau mau tampilkan Sabtu & Minggu juga.
 */
export default class WeekRange {
  static readonly DAYS_SHOWN = 5;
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
}