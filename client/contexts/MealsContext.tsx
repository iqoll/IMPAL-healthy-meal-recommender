// contexts/MealsContext.tsx
// Keadaan yang dipakai bersama oleh halaman Meals dan Chat.
// Data makanannya sendiri dimuat dari server oleh tiap halaman (lihat services/meals.ts).
import { createContext, Dispatch, ReactNode, SetStateAction, useCallback, useContext, useMemo, useState } from 'react';
import { startOfDay } from '@/utils/date';

interface MealsContextValue {
  selectedDate: Date; // Tanggal yang sedang dibuka di halaman Meals
  setSelectedDate: Dispatch<SetStateAction<Date>>;
  // Resep chat AI yang sudah ditambahkan ke Daily Meals
  isRecipeAdded: (recipeId: string) => boolean;
  linkRecipe: (recipeId: string, mealId: string) => void;
  unlinkMeal: (mealId: string) => void; // Makanan dihapus: resepnya bisa ditambahkan lagi
}

const MealsContext = createContext<MealsContextValue | null>(null);

export function MealsProvider({ children }: { children: ReactNode }) {
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));
  const [recipeMealIds, setRecipeMealIds] = useState<Record<string, string>>({}); // id resep -> id makanan

  const linkRecipe = useCallback(
    (recipeId: string, mealId: string) => setRecipeMealIds((prev) => ({ ...prev, [recipeId]: mealId })),
    [],
  );
  const unlinkMeal = useCallback(
    (mealId: string) =>
      setRecipeMealIds((prev) => Object.fromEntries(Object.entries(prev).filter(([, id]) => id !== mealId))),
    [],
  );

  const value = useMemo<MealsContextValue>(
    () => ({
      selectedDate,
      setSelectedDate,
      isRecipeAdded: (recipeId) => recipeId in recipeMealIds,
      linkRecipe,
      unlinkMeal,
    }),
    [selectedDate, recipeMealIds, linkRecipe, unlinkMeal],
  );

  return <MealsContext.Provider value={value}>{children}</MealsContext.Provider>;
}

export function useMeals() {
  const value = useContext(MealsContext);
  if (!value) throw new Error('useMeals harus dipakai di dalam MealsProvider');
  return value;
}
