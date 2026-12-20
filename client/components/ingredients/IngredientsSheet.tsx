// components/ingredients/IngredientsSheet.tsx
// Pop up Ingredients. Dibuka dari kartu "Log Ingredients" di Home.
// Isinya berganti antara daftar bahan dan form tambah / edit.
import { useEffect, useState } from 'react';
import BottomSheet from '@/shared/BottomSheet';
import IngredientForm from '@/components/ingredients/IngredientForm';
import IngredientList from '@/components/ingredients/IngredientList';
import Ingredient from '@/models/Ingredient';
import { confirmDelete } from '@/utils/confirmDelete';

interface IngredientsSheetProps {
  visible: boolean;
  startWithForm?: boolean;                  // true = langsung ke form "New Ingredients" (Quick log)
  ingredients: Ingredient[];
  onClose: () => void;
  onSave: (ingredient: Ingredient) => void; // Dipanggil untuk tambah & edit (id sama = edit)
  onDelete: (id: string) => void;
}

type SheetView = { name: 'list' } | { name: 'form'; ingredient: Ingredient | null };

export default function IngredientsSheet({
  visible,
  startWithForm = false,
  ingredients,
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
    confirmDelete('Delete Ingredient', `Delete "${ingredient.name}" from your ingredients?`, () => {
      onDelete(ingredient.id);
      showList();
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
          onAdd={() => setView({ name: 'form', ingredient: null })}
          onEdit={(ingredient) => setView({ name: 'form', ingredient })}
          onDelete={handleDelete}
        />
      ) : (
        <IngredientForm
          ingredient={view.ingredient}
          onBack={showList}
          onSave={(ingredient) => {
            onSave(ingredient);
            showList();
          }}
          onDelete={handleDelete}
        />
      )}
    </BottomSheet>
  );
}
