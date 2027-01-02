/// <reference types="jest" />
// Unit test untuk services/deviceNotifications.ts (notifikasi aplikasi di HP user)
import { Platform } from 'react-native';
import NotificationItem from '@/models/NotificationItem';
import {
  DAILY_REMINDER_SCHEDULES,
  cancelAllDeviceReminders,
  cancelIngredientExpiryReminder,
  getNotificationsEnabled,
  initializeDeviceNotifications,
  resolveNotificationRoute,
  restoreIngredientExpiryReminders,
  scheduleIngredientExpiryReminder,
  setNotificationsEnabled,
  syncContextualDeviceNotifications,
} from '../deviceNotifications';

const mockStore = new Map<string, string>();

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStore.set(key, value);
  }),
}));

interface MockRequest {
  identifier: string;
  content: { title: string };
  trigger: { type?: string } | null;
}

// Jadwal yang belum berbunyi, seperti di HP. Tanpa trigger.type = langsung tampil, jadi tidak disimpan.
const mockScheduled = new Map<string, MockRequest>();

const mockSetNotificationHandler = jest.fn((_handler: unknown) => undefined);
const mockSetNotificationChannelAsync = jest.fn(async (_id: string, _channel: unknown) => null);
const mockGetPermissionsAsync = jest.fn(async () => ({ status: 'granted' }));
const mockRequestPermissionsAsync = jest.fn(async (_permissions: unknown) => ({ status: 'granted' }));
const mockScheduleNotificationAsync = jest.fn(async (req: MockRequest) => {
  if (req.trigger?.type) mockScheduled.set(req.identifier, req);
  return req.identifier;
});
const mockCancelAllScheduledNotificationsAsync = jest.fn(async () => mockScheduled.clear());
const mockSetBadgeCountAsync = jest.fn(async (_count: number) => true);

jest.mock('expo-notifications', () => ({
  AndroidImportance: {
    DEFAULT: 3,
    HIGH: 4,
    MAX: 5,
  },
  SchedulableTriggerInputTypes: {
    DAILY: 'daily',
    DATE: 'date',
    TIME_INTERVAL: 'timeInterval',
  },
  setNotificationHandler: (handler: unknown) => mockSetNotificationHandler(handler),
  setNotificationChannelAsync: (id: string, channel: unknown) => mockSetNotificationChannelAsync(id, channel),
  getPermissionsAsync: () => mockGetPermissionsAsync(),
  requestPermissionsAsync: (permissions: unknown) => mockRequestPermissionsAsync(permissions),
  scheduleNotificationAsync: (req: MockRequest) => mockScheduleNotificationAsync(req),
  getAllScheduledNotificationsAsync: async () => [...mockScheduled.values()],
  cancelScheduledNotificationAsync: async (identifier: string) => {
    mockScheduled.delete(identifier);
  },
  cancelAllScheduledNotificationsAsync: () => mockCancelAllScheduledNotificationsAsync(),
  setBadgeCountAsync: (count: number) => mockSetBadgeCountAsync(count),
}));

const scheduledIds = () => [...mockScheduled.keys()].sort();
const sentTitles = () => mockScheduleNotificationAsync.mock.calls.map(([req]) => req.content.title);

const setPlatformOS = (os: 'android' | 'ios' | 'web') => {
  Object.defineProperty(Platform, 'OS', { value: os, configurable: true });
};

beforeEach(() => {
  mockStore.clear();
  mockScheduled.clear();
  jest.clearAllMocks();
  setPlatformOS('android');
  mockGetPermissionsAsync.mockResolvedValue({ status: 'granted' });
  mockRequestPermissionsAsync.mockResolvedValue({ status: 'granted' });
});

describe('initializeDeviceNotifications (HP Android/iOS)', () => {
  it('DN-01 membuat 3 channel Android dan menjadwalkan semua pengingat harian', async () => {
    const result = await initializeDeviceNotifications();
    expect(result).toEqual({
      enabled: true,
      granted: true,
      scheduledCount: DAILY_REMINDER_SCHEDULES.length,
    });
    expect(mockSetNotificationChannelAsync).toHaveBeenCalledTimes(3);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(DAILY_REMINDER_SCHEDULES.length);

    const lunchCall = mockScheduleNotificationAsync.mock.calls.find(
      (c) => c[0]?.identifier === 'maseh-daily-lunch',
    );
    expect(lunchCall?.[0]).toMatchObject({
      identifier: 'maseh-daily-lunch',
      content: {
        title: 'Lunch picks are ready',
        body: '3 healthy meals based on your preferences.',
      },
      trigger: {
        type: 'daily',
        channelId: 'meals',
        hour: 12,
        minute: 0,
      },
    });
  });

  it('DN-02 ketika izin ditolak -> tidak menjadwalkan notifikasi', async () => {
    mockGetPermissionsAsync.mockResolvedValue({ status: 'undetermined' });
    mockRequestPermissionsAsync.mockResolvedValue({ status: 'denied' });

    const result = await initializeDeviceNotifications();
    expect(result).toEqual({ enabled: true, granted: false, scheduledCount: 0 });
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('DN-03 menonaktifkan switch Notifications -> membatalkan semua jadwal & tersimpan', async () => {
    await setNotificationsEnabled(false);
    expect(await getNotificationsEnabled()).toBe(false);
    expect(mockCancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);

    const init = await initializeDeviceNotifications();
    expect(init).toEqual({ enabled: false, granted: false, scheduledCount: 0 });
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('DN-04 pada platform web -> aman tanpa error dan tidak memanggil API native', async () => {
    setPlatformOS('web');
    const result = await initializeDeviceNotifications();
    expect(result).toEqual({ enabled: true, granted: false, scheduledCount: 0 });
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });
});

describe('syncContextualDeviceNotifications', () => {
  const sampleItems = [
    NotificationItem.fromJSON({
      id: '10',
      key: 'expiry:7:2027-01-03',
      category: 'reminders',
      iconType: 'expiry',
      title: 'Bayam expires tomorrow',
      message: "Use it in today's meal so it won't go to waste.",
      isRead: false,
      createdAt: '2027-01-02T12:00:00.000Z',
    }),
    NotificationItem.fromJSON({
      id: '11',
      key: 'water:2027-01-02',
      category: 'water',
      iconType: 'water',
      title: 'Time to drink water',
      message: "You've had 600 of 2000 ml today.",
      isRead: true, // sudah dibaca -> tidak dikirim ke HP
      createdAt: '2027-01-02T12:50:00.000Z',
    }),
  ];

  it('DN-05 mengirim notifikasi belum dibaca sekali saja ke HP dan tidak duplikat pada sync berikutnya', async () => {
    const first = await syncContextualDeviceNotifications(sampleItems, 1);
    expect(first).toBe(1);
    expect(mockSetBadgeCountAsync).toHaveBeenCalledWith(1);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(1);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: 'maseh-ctx-expiry:7:2027-01-03',
        content: expect.objectContaining({
          title: 'Bayam expires tomorrow',
        }),
      }),
    );

    mockScheduleNotificationAsync.mockClear();
    const second = await syncContextualDeviceNotifications(sampleItems, 1);
    expect(second).toBe(0);
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });
});

describe('scheduleIngredientExpiryReminder', () => {
  const now = new Date(2027, 0, 2, 13, 0, 0);

  it('DN-06 bahan kedaluwarsa 4 hari lagi -> menjadwalkan trigger DATE H-1 jam 09:00', async () => {
    const ok = await scheduleIngredientExpiryReminder('7', 'Bayam', new Date(2027, 0, 6), now);
    expect(ok).toBe(true);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: 'maseh-expiry-7-2027-01-06',
        content: expect.objectContaining({
          title: 'Bayam expires tomorrow',
          body: "Use it in today's meal so it won't go to waste.",
        }),
        trigger: expect.objectContaining({
          type: 'date',
          channelId: 'reminders',
          date: new Date(2027, 0, 5, 9, 0, 0, 0),
        }),
      }),
    );
  });

  it('DN-07 bahan kedaluwarsa besok -> langsung kirim pengingat', async () => {
    const ok = await scheduleIngredientExpiryReminder('8', 'Susu', new Date(2027, 0, 3), now);
    expect(ok).toBe(true);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({ title: 'Susu expires tomorrow' }),
        trigger: { channelId: 'reminders' },
      }),
    );
  });

  it('DN-08 bahan sudah lewat tanggal kedaluwarsa -> tidak dijadwalkan', async () => {
    const ok = await scheduleIngredientExpiryReminder('9', 'Roti', new Date(2027, 0, 1), now);
    expect(ok).toBe(false);
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });
});

describe('pembatalan & pemulihan pengingat', () => {
  const now = new Date(2027, 0, 2, 13, 0, 0);
  const expiryItem = (key: string, title: string) =>
    NotificationItem.fromJSON({
      id: '20',
      key,
      category: 'reminders',
      iconType: 'expiry',
      title,
      message: "Use it in today's meal so it won't go to waste.",
      isRead: false,
      createdAt: '2027-01-02T12:00:00.000Z',
    });

  it('DN-10 logout -> semua jadwal batal, juga yang penjadwalannya masih berjalan', async () => {
    const init = initializeDeviceNotifications(); // sengaja belum ditunggu
    const schedule = scheduleIngredientExpiryReminder('7', 'Bayam', new Date(2027, 0, 6), now);
    await cancelAllDeviceReminders();
    await Promise.all([init, schedule]);

    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(DAILY_REMINDER_SCHEDULES.length + 1);
    expect(scheduledIds()).toEqual([]);
    expect(mockSetBadgeCountAsync).toHaveBeenLastCalledWith(0);
  });

  it('DN-11 bahan dihapus -> hanya pengingat bahan itu yang batal', async () => {
    await scheduleIngredientExpiryReminder('7', 'Bayam', new Date(2027, 0, 6), now);
    await scheduleIngredientExpiryReminder('77', 'Tomat', new Date(2027, 0, 6), now);

    await cancelIngredientExpiryReminder('7');
    expect(scheduledIds()).toEqual(['maseh-expiry-77-2027-01-06']);
  });

  it('DN-12 tanggal kedaluwarsa diubah / dikosongkan -> pengingat lama batal', async () => {
    await scheduleIngredientExpiryReminder('7', 'Bayam', new Date(2027, 0, 6), now);
    await scheduleIngredientExpiryReminder('7', 'Bayam', new Date(2027, 0, 9), now);
    expect(scheduledIds()).toEqual(['maseh-expiry-7-2027-01-09']);

    expect(await scheduleIngredientExpiryReminder('7', 'Bayam', null, now)).toBe(false);
    expect(scheduledIds()).toEqual([]);
  });

  it('DN-13 bahan kedaluwarsa besok -> hanya satu notifikasi, walau disinkronkan dan diedit lagi', async () => {
    const expiry = new Date(2027, 0, 3);
    expect(await scheduleIngredientExpiryReminder('8', 'Susu', expiry, now)).toBe(true);
    expect(await syncContextualDeviceNotifications([expiryItem('expiry:8:2027-01-03', 'Susu expires tomorrow')], 1)).toBe(0);
    expect(await scheduleIngredientExpiryReminder('8', 'Susu', expiry, now)).toBe(false);
    expect(sentTitles()).toEqual(['Susu expires tomorrow']);
  });

  it('DN-14 pengingat yang sudah terjadwal atau sudah berbunyi tidak dikirim lagi oleh sinkronisasi', async () => {
    const items = [expiryItem('expiry:7:2027-01-06', 'Bayam expires tomorrow')];
    await scheduleIngredientExpiryReminder('7', 'Bayam', new Date(2027, 0, 6), now);
    expect(await syncContextualDeviceNotifications(items, 1)).toBe(0);

    mockScheduled.clear(); // sudah berbunyi
    expect(await syncContextualDeviceNotifications(items, 1)).toBe(0);
  });

  it('DN-15 pengingat yang batal sebelum berbunyi tetap bisa dikirim sesudahnya', async () => {
    await scheduleIngredientExpiryReminder('7', 'Bayam', new Date(2027, 0, 6), now);
    await cancelAllDeviceReminders();
    expect(
      await syncContextualDeviceNotifications([expiryItem('expiry:7:2027-01-06', 'Bayam expires tomorrow')], 1),
    ).toBe(1);
  });

  it('DN-16 notifikasi yang sama dengan pengingat harian tidak dikirim lagi', async () => {
    const items = DAILY_REMINDER_SCHEDULES.map((item) => expiryItem(`x:${item.identifier}`, item.title));
    expect(await syncContextualDeviceNotifications(items, items.length)).toBe(0);
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('DN-17 setelah login -> jadwal bahan disamakan dengan daftar di server', async () => {
    await scheduleIngredientExpiryReminder('5', 'Sudah dihapus di HP lain', new Date(2027, 0, 8), now);
    mockScheduleNotificationAsync.mockClear();

    const count = await restoreIngredientExpiryReminders(
      [
        { id: '9', name: 'Keju', expiryDate: new Date(2027, 0, 20) },
        { id: '7', name: 'Bayam', expiryDate: new Date(2027, 0, 6) },
        { id: '8', name: 'Susu', expiryDate: new Date(2027, 0, 3) }, // besok: bagian sinkronisasi
        { id: '6', name: 'Roti', expiryDate: new Date(2027, 0, 1) }, // sudah lewat
        { id: '4', name: 'Garam', expiryDate: null },
      ],
      now,
    );
    expect(count).toBe(2);
    expect(sentTitles()).toEqual(['Bayam expires tomorrow', 'Keju expires tomorrow']);
    expect(scheduledIds()).toEqual(['maseh-expiry-7-2027-01-06', 'maseh-expiry-9-2027-01-20']);
  });

  it('DN-18 switch Notifications mati -> pengingat bahan tidak dijadwalkan', async () => {
    await setNotificationsEnabled(false);
    const bayam = { id: '7', name: 'Bayam', expiryDate: new Date(2027, 0, 6) };
    expect(await restoreIngredientExpiryReminders([bayam], now)).toBe(0);
    expect(await scheduleIngredientExpiryReminder('7', 'Bayam', bayam.expiryDate, now)).toBe(false);
    expect(scheduledIds()).toEqual([]);
  });
});

describe('resolveNotificationRoute', () => {
  it('DN-09 memvalidasi rute tujuan saat banner HP ditekan', () => {
    expect(resolveNotificationRoute({ route: '/(tabs)/meals' })).toBe('/(tabs)/meals');
    expect(resolveNotificationRoute({ route: '/(tabs)/health' })).toBe('/(tabs)/health');
    expect(resolveNotificationRoute({ route: '/invalid-route' })).toBe('/notification');
    expect(resolveNotificationRoute(null)).toBeNull();
  });
});
