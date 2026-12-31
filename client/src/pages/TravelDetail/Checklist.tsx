import { useState, type FormEvent } from "react";
import Checkbox from "@mui/material/Checkbox";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DeleteIcon from "@mui/icons-material/Delete";
import { FormDialog } from "../../components/FormDialog";
import { PageHeader } from "../../components/PageHeader";
import { PageState } from "../../components/PageState";
import { useTripChecklist } from "./hooks/useTripChecklist";
import { useTripOutlet } from "./tripOutlet";

export function TravelChecklistPage() {
  const { trip, reloadTrip } = useTripOutlet();
  const checklist = useTripChecklist(trip.id);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const prepared = checklist.items.filter((item) => item.isPrepared).length;
  const percent = checklist.items.length > 0 ? Math.round((prepared / checklist.items.length) * 100) : 0;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await checklist.create({ name, quantity: Number(quantity) || 1 });
      setOpen(false);
      setName("");
      setQuantity("1");
      await reloadTrip();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Checklist" subtitle="O que levar nesta viagem." actionLabel="Adicionar item" onAction={() => setOpen(true)} />
      <PageState
        loading={checklist.loading}
        error={checklist.error}
        empty={checklist.items.length === 0}
        emptyTitle="Nenhum item na mala ainda."
        emptyAction="Adicionar item"
        onRetry={() => void checklist.load()}
        onEmptyAction={() => setOpen(true)}
      >
        <Paper elevation={0} sx={{ p: 2.5, borderRadius: 4, mb: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {prepared} de {checklist.items.length} itens prontos
          </Typography>
          <LinearProgress variant="determinate" value={percent} sx={{ height: 8, borderRadius: 999 }} />
        </Paper>
        <Stack spacing={1}>
          {checklist.items.map((item) => (
            <Paper key={item.id} elevation={0} sx={{ px: 1.5, py: 1, borderRadius: 3 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Checkbox
                  checked={item.isPrepared}
                  onChange={() =>
                    void checklist.update(item.id, { isPrepared: !item.isPrepared }).then(() => reloadTrip())
                  }
                />
                <Typography sx={{ flex: 1, textDecoration: item.isPrepared ? "line-through" : "none" }}>
                  {item.name}
                  {item.quantity > 1 ? ` · ${item.quantity}` : ""}
                </Typography>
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
      </PageState>
      <FormDialog
        open={open}
        title="Novo item"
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
