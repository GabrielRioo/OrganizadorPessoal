import type { PackingCategory } from "../types/models";
import { packingCategoryLabels } from "./labels";

export const packingCategories: PackingCategory[] = [
  "CLOTHES",
  "HYGIENE",
  "HEALTH",
  "SHOES",
  "ELECTRONICS",
  "BEACH",
  "DOCUMENTS",
  "ACCESSORIES",
  "OTHER",
];

export type PackingCategoryFilter = "all" | "uncategorized" | PackingCategory;

export type PackingGroup<T> = {
  key: string;
  label: string;
  items: T[];
};

type Categorizable = {
  name: string;
  category: PackingCategory | null;
};

export function packingCategoryLabel(category: PackingCategory | null) {
  return category ? packingCategoryLabels[category] : "Sem categoria";
}

export function matchesPackingFilter(item: Categorizable, filter: PackingCategoryFilter, query: string) {
  const matchesCategory =
    filter === "all" ? true : filter === "uncategorized" ? item.category == null : item.category === filter;
  if (!matchesCategory) {
    return false;
  }
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  return `${item.name} ${packingCategoryLabel(item.category)}`.toLowerCase().includes(needle);
}

export function groupPackingItems<T extends Categorizable>(items: T[]): PackingGroup<T>[] {
  const groups: PackingGroup<T>[] = packingCategories
    .map((category) => ({
      key: category,
      label: packingCategoryLabels[category],
      items: items.filter((item) => item.category === category).sort((left, right) => left.name.localeCompare(right.name, "pt-BR")),
    }))
    .filter((group) => group.items.length > 0);

  const uncategorized = items
    .filter((item) => item.category == null)
    .sort((left, right) => left.name.localeCompare(right.name, "pt-BR"));
  if (uncategorized.length > 0) {
    groups.push({ key: "uncategorized", label: "Sem categoria", items: uncategorized });
  }
  return groups;
}
