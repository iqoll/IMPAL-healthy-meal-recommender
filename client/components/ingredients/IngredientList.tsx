// components/ingredients/IngredientList.tsx
// Tampilan daftar: filter kategori, urutan, tombol tambah, dan baris-baris bahan.
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import IngredientChip from '@/components/ingredients/IngredientChip';
import IngredientRow from '@/components/ingredients/IngredientRow';
import Ingredient, {
  INGREDIENT_CATEGORIES,
  INGREDIENT_SORTS,
  IngredientCategory,
  IngredientSort,
} from '@/models/Ingredient';
import { colors, fonts } from '@/styles/global';

interface IngredientListProps {
  ingredients: Ingredient[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onAdd: () => void;
  onEdit: (ingredient: Ingredient) => void;
  onDelete: (ingredient: Ingredient) => void;
}

const FILTERS: ('All' | IngredientCategory)[] = ['All', ...INGREDIENT_CATEGORIES];

export default function IngredientList({
  ingredients,
  loading,
  error,
  onRetry,
  onAdd,
  onEdit,
  onDelete,
}: IngredientListProps) {
  const [filter, setFilter] = useState<'All' | IngredientCategory>('All');
  const [sort, setSort] = useState<IngredientSort>('Newest');
  const [showSort, setShowSort] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null); // Hanya satu baris yang terbuka

  const visible = Ingredient.sort(
    ingredients.filter((item) => filter === 'All' || item.category === filter),
    sort,
  );

  return (
    <>
      <Text style={styles.title}>Ingredients</Text>

      <View style={styles.filterRow}>
        <ScrollView
          horizontal
          style={styles.filterScroll}
          contentContainerStyle={styles.chips}
          showsHorizontalScrollIndicator={false}
        >
          {FILTERS.map((item) => (
            <IngredientChip key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />
          ))}
        </ScrollView>
        <TouchableOpacity
          onPress={() => setShowSort((prev) => !prev)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Sort ingredients"
          accessibilityState={{ expanded: showSort }}
        >
          <Ionicons name="options-outline" size={20} color={showSort ? colors.primary : '#1A1A1A'} />
        </TouchableOpacity>
      </View>

      {showSort ? (
        <View style={styles.sortRow}>
          {INGREDIENT_SORTS.map((item) => (
            <IngredientChip key={item} label={item} selected={sort === item} onPress={() => setSort(item)} />
          ))}
        </View>
      ) : null}

      <TouchableOpacity style={styles.addButton} onPress={onAdd} activeOpacity={0.7}>
        <Ionicons name="add" size={18} color={colors.primary} />
        <Text style={styles.addText}>Add new ingredients</Text>
      </TouchableOpacity>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onScrollBeginDrag={() => setOpenId(null)}
      >
        {visible.map((item) => (
          <IngredientRow
            key={item.id}
            ingredient={item}
            isOpen={openId === item.id}
            onOpenChange={(open) => setOpenId(open ? item.id : null)}
            onEdit={() => onEdit(item)}
            onDelete={() => onDelete(item)}
          />
        ))}
        {/* Saat memuat ulang, daftar lama tetap tampil; status hanya muncul jika daftar kosong */}
        {visible.length === 0 && loading ? <ActivityIndicator style={styles.status} color={colors.primary} /> : null}
        {visible.length === 0 && !loading && !error ? (
          <Text style={styles.empty}>
            {filter === 'All' ? 'No ingredients yet.' : `No ingredients in ${filter}.`}
          </Text>
        ) : null}
        {error && !loading ? (
          <View style={styles.status}>
            <Text style={styles.empty}>{error}</Text>
            <TouchableOpacity onPress={onRetry} hitSlop={8} activeOpacity={0.7}>
              <Text style={styles.retry}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 22,
    fontFamily: fonts.medium,
    color: '#1A1A1A',
    marginBottom: 14,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  filterScroll: {
    flex: 1,
  },
  chips: {
    gap: 6,
  },
  sortRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EDEDED',
    marginBottom: 20,
  },
  addText: {
    fontSize: 13,
    color: colors.primary,
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: 12,
    paddingBottom: 16,
  },
  empty: {
    marginTop: 24,
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
  },
  status: {
    marginTop: 24,
    alignItems: 'center',
    gap: 8,
  },
  retry: {
    fontSize: 13,
    fontFamily: fonts.medium,
    color: colors.primary,
  },
});
