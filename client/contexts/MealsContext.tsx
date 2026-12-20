// contexts/MealsContext.tsx
// Catatan makanan dari server (tabel log_kalender + menu_makanan), dipakai bersama oleh
// halaman Meals, Calendar, dan Chat. Data dimuat per bulan dan disimpan sementara di memori.
//
// addMeal / updateMeal / deleteMeal melempar error jika gagal disimpan ke server;
// daftar di aplikasi baru berubah setelah server berhasil menyimpan.
import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useFocusEffect } from 'expo-router';
import { createMeal, fetchMeals, removeMeal, saveMeal } from '@/services/meals';
import { getAuthToken } from '@/services/session';
import { MealEntry, MealInput, MealSource } from '@/types/meal';
import { daysInMonth, startOfDay, toDateKey } from '@/utils/date';

export type LoadStatus = 'loading' | 'ready' | 'error';

interface MealsContextValue {
  selectedDate: Date; // Tanggal yang sedang dibuka di halaman Meals
  setSelectedDate: Dispatch<SetStateAction<Date>>;
  getMeals: (date: Date) => MealEntry[];
  hasMeal: (id: string) => boolean;
  getStatus: (date: Date) => LoadStatus; // Status muat data bulan dari tanggal ini
  loadMonth: (date: Date) => Promise<void>;
  addMeal: (date: Date, meal: MealInput, source: MealSource) => Promise<MealEntry>;
  updateMeal: (meal: MealEntry) => Promise<void>;
  deleteMeal: (id: string) => Promise<void>;
}

const monthKey = (date: Date) => toDateKey(date).slice(0, 7); // YYYY-MM

const MealsContext = createContext<MealsContextValue | null>(null);

export function MealsProvider({ children }: { children: ReactNode }) {
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));
  const [meals, setMeals] = useState<MealEntry[]>([]);
  const [status, setStatus] = useState<Record<string, LoadStatus>>({});

  // Naik setiap data berubah, untuk mengetahui hasil muat yang sudah usang
  const version = useRef(0);
  const loadedToken = useRef(getAuthToken());

  const loadMonth = useCallback(async (date: Date) => {
    // Pengguna berganti (login): jangan tampilkan data pengguna sebelumnya
    if (loadedToken.current !== getAuthToken()) {
      loadedToken.current = getAuthToken();
      version.current += 1;
      setMeals([]);
      setStatus({});
    }

    const month = monthKey(date);
    const lastDay = daysInMonth(date.getFullYear(), date.getMonth());
    setStatus((prev) => ({ ...prev, [month]: 'loading' }));

    try {
      let loaded: MealEntry[];
      let startVersion: number;
      do {
        startVersion = version.current;
        loaded = await fetchMeals(`${month}-01`, `${month}-${lastDay}`);
      } while (startVersion !== version.current); // Data berubah selagi dimuat: muat ulang

      setMeals((prev) => [...prev.filter((meal) => !meal.date.startsWith(month)), ...loaded]);
      setStatus((prev) => ({ ...prev, [month]: 'ready' }));
    } catch (error) {
      console.warn('[meals]', error);
      setStatus((prev) => ({ ...prev, [month]: 'error' }));
    }
  }, []);

  const addMeal = useCallback(async (date: Date, meal: MealInput, source: MealSource) => {
    const created = await createMeal(toDateKey(date), meal, source);
    version.current += 1;
    setMeals((prev) => [...prev.filter((item) => item.id !== created.id), created]);
    return created;
  }, []);

  const updateMeal = useCallback(async (meal: MealEntry) => {
    const saved = await saveMeal(meal);
    version.current += 1;
    setMeals((prev) => prev.map((item) => (item.id === saved.id ? saved : item)));
  }, []);

  const deleteMeal = useCallback(async (id: string) => {
    await removeMeal(id);
    version.current += 1;
    setMeals((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const value = useMemo<MealsContextValue>(
    () => ({
      selectedDate,
      setSelectedDate,
      getMeals: (date) => {
        const key = toDateKey(date);
        return meals.filter((meal) => meal.date === key);
      },
      hasMeal: (id) => meals.some((meal) => meal.id === id),
      getStatus: (date) => status[monthKey(date)] ?? 'loading',
      loadMonth,
      addMeal,
      updateMeal,
      deleteMeal,
    }),
    [selectedDate, meals, status, loadMonth, addMeal, updateMeal, deleteMeal],
  );

  return <MealsContext.Provider value={value}>{children}</MealsContext.Provider>;
}

export function useMeals() {
  const value = useContext(MealsContext);
  if (!value) throw new Error('useMeals harus dipakai di dalam MealsProvider');
  return value;
}

// Muat data bulan dari `date` setiap layar dibuka atau bulannya berganti
export function useLoadMonth(date: Date) {
  const { loadMonth } = useMeals();
  const year = date.getFullYear();
  const month = date.getMonth();

  useFocusEffect(
    useCallback(() => {
      loadMonth(new Date(year, month, 1));
    }, [loadMonth, year, month]),
  );
}
