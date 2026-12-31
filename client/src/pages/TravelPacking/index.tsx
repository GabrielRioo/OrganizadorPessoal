import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { FormDialog } from "../../components/FormDialog";
import { PackingCategoryFilters } from "../../components/PackingCategoryFilters";
import { PageHeader } from "../../components/PageHeader";
import { PageState } from "../../components/PageState";
import { QuantityField } from "../../components/QuantityField";
import type { PackingCategory, PackingItem } from "../../types/models";
import { packingCategoryLabels } from "../../utils/labels";
import {
  groupPackingItems,
  matchesPackingFilter,
  packingCategories,
  type PackingCategoryFilter,
} from "../../utils/packing";
import { usePackingItems } from "./hooks/usePackingItems";

export function TravelPackingPage() {
  const navigate = useNavigate();
  const packing = usePackingItems();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<PackingItem | null>(null);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [category, setCategory] = useState<PackingCategory | "">("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PackingCategoryFilter>("all");

  const visible = useMemo(
    () => packing.items.filter((item) => matchesPackingFilter(item, filter, query)),
    [packing.items, filter, query],
  );
  const groups = useMemo(() => groupPackingItems(visible), [visible]);

  function openCreate() {
    setEditing(null);
    setName("");
    setQuantity("1");
    setCategory(filter !== "all" && filter !== "uncategorized" ? filter : "");
    setOpen(true);
  }

  function openEdit(item: PackingItem) {
    setEditing(item);
    setName(item.name);
    setQuantity(String(item.quantity));
    setCategory(item.category ?? "");
    setOpen(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { name, quantity: Number(quantity) || 1, category: category || null };
      if (editing) {
        await packing.update(editing.id, payload);
      } else {
        await packing.create(payload);
      }
      setOpen(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Checklist geral"
        subtitle="Monte a mala padrão uma vez e importe em qualquer viagem. O que mudar depois na viagem não altera esta lista."
        actionLabel="Adicionar item"
        onAction={openCreate}
        extra={<Button onClick={() => navigate("/travel")}>Voltar</Button>}
      />
      <PageState
        loading={packing.loading}
        error={packing.error}
        empty={packing.items.length === 0}
        emptyTitle="Nenhum item no checklist geral ainda."
        emptyAction="Adicionar item"
        onRetry={() => void packing.load()}
        onEmptyAction={openCreate}
      >
        <TextField
          label="Buscar"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          fullWidth
          sx={{ mb: 2 }}
        />
        <PackingCategoryFilters items={packing.items} value={filter} onChange={setFilter} />
        {visible.length === 0 ? (
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, textAlign: "center" }}>
            <Typography color="text.secondary">Nenhum item neste filtro.</Typography>
          </Paper>
        ) : (
          <Stack spacing={2.5}>
            {groups.map((group) => (
              <Stack key={group.key} spacing={1}>
                <Typography variant="overline" color="text.secondary">
                  {group.label} · {group.items.length}
                </Typography>
                {group.items.map((item) => (
                  <Paper key={item.id} elevation={0} sx={{ px: 2, py: 1.25, borderRadius: 3 }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Typography sx={{ flex: 1, minWidth: 0 }}>{item.name}</Typography>
                      <QuantityField
                        value={item.quantity}
                        itemName={item.name}
                        onCommit={(next) => void packing.update(item.id, { quantity: next })}
                      />
                      <IconButton aria-label="Editar" size="small" onClick={() => openEdit(item)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton aria-label="Excluir" size="small" onClick={() => void packing.remove(item.id)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            ))}
          </Stack>
        )}
      </PageState>
      <FormDialog
        open={open}
        title={editing ? "Editar item" : "Novo item"}
        saving={saving}
        onClose={() => setOpen(false)}
        onSubmit={(event) => void handleSubmit(event)}
      >
        <TextField
          label="Item"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          fullWidth
          sx={{ mt: 1 }}
        />
        <TextField
          select
          label="Categoria"
          value={category}
          onChange={(event) => setCategory(event.target.value as PackingCategory | "")}
          fullWidth
        >
          <MenuItem value="">Sem categoria</MenuItem>
          {packingCategories.map((item) => (
            <MenuItem key={item} value={item}>
              {packingCategoryLabels[item]}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Quantidade"
          type="number"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          slotProps={{ htmlInput: { min: 1, max: 999 } }}
          fullWidth
        />
      </FormDialog>
    </>
  );
}
