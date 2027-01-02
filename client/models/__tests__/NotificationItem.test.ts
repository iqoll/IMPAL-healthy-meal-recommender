/// <reference types="jest" />
// Unit test untuk models/NotificationItem.ts
import NotificationItem, {
  NotificationJSON,
  formatRelativeTime,
  getDayGroupLabel,
} from '../NotificationItem';

const NOW = new Date(2027, 0, 2, 13, 0, 0); // 2 Jan 2027 13:00 waktu lokal

const sampleWater = (overrides: Partial<NotificationJSON> = {}): NotificationJSON => ({
  id: '1',
  key: 'water:2027-01-02',
  category: 'water',
  iconType: 'water',
  title: 'Time to drink water',
  message: "You've had 600 of 2000 ml today.",
  isRead: false,
  createdAt: new Date(2027, 0, 2, 12, 50, 0).toISOString(), // 10 mins ago
  ...overrides,
});

const sampleLunch = (overrides: Partial<NotificationJSON> = {}): NotificationJSON => ({
  id: '2',
  key: 'meal:lunch:2027-01-02',
  category: 'meals',
  iconType: 'meal',
  title: 'Lunch picks are ready',
  message: '3 healthy meals based on your preferences.',
  isRead: false,
  createdAt: new Date(2027, 0, 2, 12, 0, 0).toISOString(), // 1 hr ago
  ...overrides,
});

const sampleExpiry = (overrides: Partial<NotificationJSON> = {}): NotificationJSON => ({
  id: '3',
  key: 'expiry:7:2027-01-03',
  category: 'reminders',
  iconType: 'expiry',
  title: 'Bayam expires tomorrow',
  message: "Use it in today's meal so it won't go to waste.",
  isRead: false,
  createdAt: new Date(2027, 0, 2, 11, 55, 0).toISOString(), // 1 hr ago
  ...overrides,
});

describe('NotificationItem.fromJSON', () => {
  it('NT-01 JSON valid -> properti & tanggal terpasang benar', () => {
    const item = NotificationItem.fromJSON(sampleWater());
    expect(item.id).toBe('1');
    expect(item.key).toBe('water:2027-01-02');
    expect(item.category).toBe('water');
    expect(item.iconType).toBe('water');
    expect(item.title).toBe('Time to drink water');
    expect(item.message).toBe("You've had 600 of 2000 ml today.");
    expect(item.isRead).toBe(false);
    expect(item.targetRoute).toBe('/(tabs)/health');
  });

  it('NT-02 kategori atau iconType tidak dikenal -> fallback aman', () => {
    const item = NotificationItem.fromJSON({
      ...sampleLunch(),
      category: 'unknown' as unknown as 'meals',
      iconType: 'weird' as unknown as 'meal',
    });
    expect(item.category).toBe('reminders');
    expect(item.iconType).toBe('reminder');
    expect(item.targetRoute).toBe('/(tabs)');
  });

  it('NT-03 targetRoute sesuai kategori (meals, water, reminders)', () => {
    expect(NotificationItem.fromJSON(sampleLunch()).targetRoute).toBe('/(tabs)/meals');
    expect(NotificationItem.fromJSON(sampleWater()).targetRoute).toBe('/(tabs)/health');
    expect(NotificationItem.fromJSON(sampleExpiry()).targetRoute).toBe('/(tabs)');
  });
});

describe('NotificationItem.markAsRead', () => {
  it('NT-04 markAsRead mengembalikan instance baru tanpa mutasi objek lama', () => {
    const unread = NotificationItem.fromJSON(sampleWater());
    const read = unread.markAsRead();
    expect(unread.isRead).toBe(false);
    expect(read.isRead).toBe(true);
    expect(read.id).toBe(unread.id);
    expect(read.markAsRead()).toBe(read); // idempoten
  });
});

describe('formatRelativeTime', () => {
  it('NT-05 < 1 menit -> "Just now"', () => {
    expect(formatRelativeTime(new Date(2027, 0, 2, 12, 59, 40), NOW)).toBe('Just now');
  });

  it('NT-06 1 menit -> "1 min ago" dan 10 menit -> "10 mins ago"', () => {
    expect(formatRelativeTime(new Date(2027, 0, 2, 12, 59, 0), NOW)).toBe('1 min ago');
    expect(formatRelativeTime(new Date(2027, 0, 2, 12, 50, 0), NOW)).toBe('10 mins ago');
  });

  it('NT-07 1 jam -> "1 hr ago" dan 3 jam -> "3 hrs ago"', () => {
    expect(formatRelativeTime(new Date(2027, 0, 2, 12, 0, 0), NOW)).toBe('1 hr ago');
    expect(formatRelativeTime(new Date(2027, 0, 2, 10, 0, 0), NOW)).toBe('3 hrs ago');
  });

  it('NT-08 1 hari -> "1 day ago", 3 hari -> "3 days ago", >= 7 hari -> tanggal singkat', () => {
    expect(formatRelativeTime(new Date(2027, 0, 1, 12, 0, 0), NOW)).toBe('1 day ago');
    expect(formatRelativeTime(new Date(2026, 11, 30, 12, 0, 0), NOW)).toBe('3 days ago');
    expect(formatRelativeTime(new Date(2026, 11, 20, 12, 0, 0), NOW)).toBe('20 Dec 2026');
  });
});

describe('getDayGroupLabel', () => {
  it('NT-09 hari sama -> "Today", kemarin -> "Yesterday", lebih lama -> tanggal singkat', () => {
    expect(getDayGroupLabel(new Date(2027, 0, 2, 8, 0, 0), NOW)).toBe('Today');
    expect(getDayGroupLabel(new Date(2027, 0, 1, 19, 30, 0), NOW)).toBe('Yesterday');
    expect(getDayGroupLabel(new Date(2026, 11, 30, 9, 0, 0), NOW)).toBe('30 Dec 2026');
  });
});

describe('filterByCategory & groupByDate', () => {
  const items = [
    NotificationItem.fromJSON(sampleExpiry()),
    NotificationItem.fromJSON(sampleWater()),
    NotificationItem.fromJSON(sampleLunch()),
    NotificationItem.fromJSON(
      sampleWater({
        id: '4',
        key: 'water:2027-01-01',
        createdAt: new Date(2027, 0, 1, 15, 0, 0).toISOString(),
      }),
    ),
  ];

  it('NT-10 filterByCategory menyaring kategori all, meals, water, reminders dengan akurat', () => {
    expect(NotificationItem.filterByCategory(items, 'all')).toHaveLength(4);
    expect(NotificationItem.filterByCategory(items, 'meals').map((i) => i.id)).toEqual(['2']);
    expect(NotificationItem.filterByCategory(items, 'water').map((i) => i.id)).toEqual(['1', '4']);
    expect(NotificationItem.filterByCategory(items, 'reminders').map((i) => i.id)).toEqual(['3']);
  });

  it('NT-11 groupByDate mengelompokkan Today & Yesterday secara berurutan dari terbaru', () => {
    const sections = NotificationItem.groupByDate(items, NOW);
    expect(sections.map((s) => s.title)).toEqual(['Today', 'Yesterday']);
    expect(sections[0].items.map((i) => i.id)).toEqual(['1', '2', '3']);
    expect(sections[1].items.map((i) => i.id)).toEqual(['4']);
  });

  it('NT-12 groupByDate daftar kosong -> []', () => {
    expect(NotificationItem.groupByDate([], NOW)).toEqual([]);
  });
});
