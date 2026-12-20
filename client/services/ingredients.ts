// services/ingredients.ts
// Bahan makanan milik pengguna yang sedang login (server: routes/ingredients.ts).
import { apiRequest } from '@/services/api';
import Ingredient, { IngredientJSON } from '@/models/Ingredient';

export async function fetchIngredients(): Promise<Ingredient[]> {
  const { ingredients } = await apiRequest<{ ingredients: IngredientJSON[] }>('/api/ingredients');
  return ingredients.map(Ingredient.fromJSON);
}

// Bahan baru (isNew) dikirim dengan POST; id dari server menggantikan id sementara di aplikasi
export async function saveIngredient(ingredient: Ingredient, isNew: boolean): Promise<Ingredient> {
  const { ingredient: saved } = await apiRequest<{ ingredient: IngredientJSON }>(
    isNew ? '/api/ingredients' : `/api/ingredients/${ingredient.id}`,
    { method: isNew ? 'POST' : 'PUT', body: ingredient.toPayload() },
  );
  return Ingredient.fromJSON(saved);
}

export async function deleteIngredient(id: string): Promise<void> {
  await apiRequest(`/api/ingredients/${id}`, { method: 'DELETE' });
}
