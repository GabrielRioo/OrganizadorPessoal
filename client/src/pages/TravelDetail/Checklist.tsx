import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { FormDialog } from "../../components/FormDialog";
import { PackingCategoryFilters } from "../../components/PackingCategoryFilters";
import { PageHeader } from "../../components/PageHeader";
import { PageState } from "../../components/PageState";
import { QuantityField } from "../../components/QuantityField";
import type { PackingCategory, TripChecklistItem } from "../../types/models";
import { packingCategoryLabels } from "../../utils/labels";
import {
  groupPackingItems,
  matchesPackingFilter,
  packingCategories,
  type PackingCategoryFilter,
} from "../../utils/packing";
import { useTripChecklist } from "./hooks/useTripChecklist";
import { useTripOutlet } from "./tripOutlet";

type PreparedFilter = "all" | "pending" | "prepared";

const preparedFilters: Array<{ value: PreparedFilter; label: string }> = [
  { value: "all", label: "Todos" },
  { value: "pending", label: "Pendentes" },
  { value: "prepared", label: "Preparados" },
];

export function TravelChecklistPage() {
  const navigate = useNavigate();
  const { trip, reloadTrip } = useTripOutlet();
  const checklist = useTripChecklist(trip.id);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [editing, setEditing] = useState<TripChecklistItem | null>(null);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [category, setCategory] = useState<PackingCategory | "">("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PackingCategoryFilter>("all");
  const [preparedFilter, setPreparedFilter] = useState<PreparedFilter>("all");
  const prepared = checklist.items.filter((item) => item.isPrepared).length;
  const percent = checklist.items.length > 0 ? Math.round((prepared / checklist.items.length) * 100) : 0;

  const visible = useMemo(() => {
    return checklist.items.filter((item) => {
      if (!matchesPackingFilter(item, filter, query)) {
        return false;
      }
      if (preparedFilter === "pending") {
        return !item.isPrepared;
      }
      if (preparedFilter === "prepared") {
        return item.isPrepared;
      }
      return true;
    });
  }, [checklist.items, filter, query, preparedFilter]);
  const groups = useMemo(() => groupPackingItems(visible), [visible]);

  function openCreate() {
    setEditing(null);
    setName("");
    setQuantity("1");
    setCategory(filter !== "all" && filter !== "uncategorized" ? filter : "");
    setOpen(true);
  }

  function openEdit(item: TripChecklistItem) {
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
        await checklist.update(editing.id, payload);
      } else {
        await checklist.create(payload);
      }
      setOpen(false);
      await reloadTrip();
    } finally {
      setSaving(false);
    }
  }

  async function handleImport() {
    setImporting(true);
    setImportMessage(null);
    try {
      const result = await checklist.importLibrary();
      if (result.imported === 0 && result.skipped === 0) {
        setImportMessage("O checklist geral ainda está vazio. Cadastre os itens padrão primeiro.");
      } else if (result.imported === 0) {
        setImportMessage("Todos os itens do checklist geral já estão nesta viagem.");
      } else {
        setImportMessage(
          result.imported === 1 ? "1 item importado." : `${result.imported} itens importados.`,
        );
      }
      await reloadTrip();
    } catch {
      setImportMessage("Não foi possível importar o checklist geral.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Checklist"
        subtitle="O que levar nesta viagem. Importe a lista geral e ajuste o que for específico."
        actionLabel="Adicionar item"
        onAction={openCreate}
        extra={
          <Stack direction="row" spacing={1}>
            <Button onClick={() => navigate("/travel/packing")}>Checklist geral</Button>
            <Button variant="outlined" disabled={importing} onClick={() => void handleImport()}>
              {importing ? "Importando..." : "Importar lista geral"}
            </Button>
          </Stack>
        }
      />
      {importMessage ? (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {importMessage}
        </Typography>
      ) : null}
      <PageState
        loading={checklist.loading}
        error={checklist.error}
        empty={checklist.items.length === 0}
        emptyTitle="Nenhum item na mala ainda. Importe o checklist geral ou adicione itens desta viagem."
        emptyAction="Importar lista geral"
        onRetry={() => void checklist.load()}
        onEmptyAction={() => void handleImport()}
      >
        <Paper elevation={0} sx={{ p: 2.5, borderRadius: 4, mb: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {prepared} de {checklist.items.length} itens prontos
          </Typography>
          <LinearProgress variant="determinate" value={percent} sx={{ height: 8, borderRadius: 999 }} />
        </Paper>
        <TextField
          label="Buscar"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          fullWidth
          sx={{ mb: 2 }}
        />
        <Stack direction="row" spacing={1} sx={{ mb: 1.5, flexWrap: "wrap", gap: 1 }}>
          {preparedFilters.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              color={preparedFilter === item.value ? "primary" : "default"}
              onClick={() => setPreparedFilter(item.value)}
            />
          ))}
        </Stack>
        <PackingCategoryFilters items={checklist.items} value={filter} onChange={setFilter} />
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
                  <Paper key={item.id} elevation={0} sx={{ px: 1.5, py: 1, borderRadius: 3 }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Checkbox
                        checked={item.isPrepared}
                        onChange={() =>
                          void checklist.update(item.id, { isPrepared: !item.isPrepared }).then(() => reloadTrip())
                        }
                      />
                      <Typography
                        sx={{
                          flex: 1,
                          minWidth: 0,
                          textDecoration: item.isPrepared ? "line-through" : "none",
                        }}
                      >
                        {item.name}
                      </Typography>
                      <QuantityField
                        value={item.quantity}
                        itemName={item.name}
                        onCommit={(next) => void checklist.update(item.id, { quantity: next })}
                      />
                      <IconButton aria-label="Editar" size="small" onClick={() => openEdit(item)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        aria-label="Excluir"
                        size="small"
                        onClick={() => void checklist.remove(item.id).then(() => reloadTrip())}
                      >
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
