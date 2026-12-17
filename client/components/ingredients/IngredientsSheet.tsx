// components/ingredients/IngredientsSheet.tsx
// Pop up Ingredients. Dibuka dari kartu "Log Ingredients" di Home.
// Isinya berganti antara daftar bahan dan form tambah / edit.
import { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import BottomSheet from '@/shared/BottomSheet';
import IngredientForm from '@/components/ingredients/IngredientForm';
import IngredientList from '@/components/ingredients/IngredientList';
import Ingredient from '@/models/Ingredient';

interface IngredientsSheetProps {
  visible: boolean;
  startWithForm?: boolean;                  // true = langsung ke form "New Ingredients" (Quick log)
  ingredients: Ingredient[];
  onClose: () => void;
  onSave: (ingredient: Ingredient) => void; // Dipanggil untuk tambah & edit (id sama = edit)
  onDelete: (id: string) => void;
}

type SheetView = { name: 'list' } | { name: 'form'; ingredient: Ingredient | null };

// Alert bawaan React Native tidak tampil di web
function confirmDelete(name: string, onConfirm: () => void) {
  const message = `Delete "${name}" from your ingredients?`;
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onConfirm();
    return;
  }
  Alert.alert('Delete Ingredient', message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}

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
    confirmDelete(ingredient.name, () => {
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
