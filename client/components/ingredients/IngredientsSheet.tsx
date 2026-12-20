// components/ingredients/IngredientsSheet.tsx
// Pop up Ingredients. Dibuka dari kartu "Log Ingredients" di Home.
// Isinya berganti antara daftar bahan dan form tambah / edit.
import { useEffect, useState } from 'react';
import BottomSheet from '@/shared/BottomSheet';
import IngredientForm from '@/components/ingredients/IngredientForm';
import IngredientList from '@/components/ingredients/IngredientList';
import Ingredient from '@/models/Ingredient';
import { confirmAction } from '@/utils/confirm';

interface IngredientsSheetProps {
  visible: boolean;
  startWithForm?: boolean;                  // true = langsung ke form "New Ingredients" (Quick log)
  ingredients: Ingredient[];
  loading: boolean;
  error: string | null;                     // Pesan jika daftar gagal dimuat
  onRetry: () => void;
  onClose: () => void;
  // Simpan ke server. Jika gagal, lempar error: form tetap terbuka agar isian tidak hilang.
  onSave: (ingredient: Ingredient, isNew: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

type SheetView = { name: 'list' } | { name: 'form'; ingredient: Ingredient | null };

export default function IngredientsSheet({
  visible,
  startWithForm = false,
  ingredients,
  loading,
  error,
  onRetry,
  onClose,
  onSave,
  onDelete,
}: IngredientsSheetProps) {
  const [view, setView] = useState<SheetView>({ name: 'list' });
  const showList = () => setView({ name: 'list' });

  // Setiap sheet dibuka, mulai dari tampilan yang diminta
  useEffect(() => {
    if (visible) setView(startWithForm ? { name: 'form', ingredient: null } : { name: 'list' });
  }, [visible, startWithForm]);

  const handleDelete = (ingredient: Ingredient) =>
    confirmAction({
      title: 'Delete Ingredient',
      message: `Delete "${ingredient.name}" from your ingredients?`,
      confirmText: 'Delete',
      destructive: true,
      onConfirm: async () => {
        try {
          await onDelete(ingredient.id);
          showList();
        } catch {
          // Pesan error ditampilkan oleh pemanggil (onDelete)
        }
      },
    });

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      onBackPress={view.name === 'form' ? showList : onClose}
      heightRatio={0.85}
      swipeArea="handle"
    >
      {view.name === 'list' ? (
        <IngredientList
          ingredients={ingredients}
          loading={loading}
          error={error}
          onRetry={onRetry}
          onAdd={() => setView({ name: 'form', ingredient: null })}
          onEdit={(ingredient) => setView({ name: 'form', ingredient })}
          onDelete={handleDelete}
        />
      ) : (
        <IngredientForm
          ingredient={view.ingredient}
          onBack={showList}
          onSave={async (ingredient) => {
            await onSave(ingredient, view.ingredient === null);
            showList();
          }}
          onDelete={handleDelete}
        />
      )}
    </BottomSheet>
  );
}
