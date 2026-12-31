import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import type { PackingCategory } from "../types/models";
import { packingCategories, type PackingCategoryFilter } from "../utils/packing";
import { packingCategoryLabels } from "../utils/labels";

type PackingCategoryFiltersProps = {
  items: Array<{ category: PackingCategory | null }>;
  value: PackingCategoryFilter;
  onChange: (value: PackingCategoryFilter) => void;
};

export function PackingCategoryFilters({ items, value, onChange }: PackingCategoryFiltersProps) {
  const uncategorizedCount = items.filter((item) => item.category == null).length;

  return (
    <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: "wrap", gap: 1 }} role="tablist" aria-label="Filtrar por categoria">
      <Chip
        label={`Todas · ${items.length}`}
        color={value === "all" ? "primary" : "default"}
        onClick={() => onChange("all")}
      />
      {packingCategories.map((category) => {
        const count = items.filter((item) => item.category === category).length;
        if (count === 0) {
          return null;
        }
        return (
          <Chip
            key={category}
            label={`${packingCategoryLabels[category]} · ${count}`}
            color={value === category ? "primary" : "default"}
            onClick={() => onChange(category)}
          />
        );
      })}
      {uncategorizedCount > 0 ? (
        <Chip
          label={`Sem categoria · ${uncategorizedCount}`}
          color={value === "uncategorized" ? "primary" : "default"}
          onClick={() => onChange("uncategorized")}
        />
      ) : null}
    </Stack>
  );
}
