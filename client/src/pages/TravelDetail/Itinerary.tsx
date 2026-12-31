import { useState, type FormEvent } from "react";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { FormDialog } from "../../components/FormDialog";
import { PageState } from "../../components/PageState";
import type { ItineraryCategory, ItineraryItem } from "../../types/models";
import { formatWeekdayDate } from "../../utils/dates";
import { itineraryCategoryLabels } from "../../utils/labels";
import { useTripItinerary } from "./hooks/useTripItinerary";
import { useTripOutlet } from "./tripOutlet";

const categories: ItineraryCategory[] = ["MEAL", "BEACH", "TOUR", "TRANSPORT", "LODGING", "SHOPPING", "EVENT", "OTHER"];

const emptyForm = {
  title: "",
  description: "",
  location: "",
  scheduledTime: "",
  category: "" as ItineraryCategory | "",
  notes: "",
};

export function TravelItineraryPage() {
  const { trip, reloadTrip } = useTripOutlet();
  const itinerary = useTripItinerary(trip.id);
  const [dayId, setDayId] = useState<string | null>(null);
  const [editing, setEditing] = useState<ItineraryItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  function openCreate(nextDayId: string) {
    setDayId(nextDayId);
    setEditing(null);
    setForm(emptyForm);
  }

  function openEdit(nextDayId: string, item: ItineraryItem) {
    setDayId(nextDayId);
    setEditing(item);
    setForm({
      title: item.title,
      description: item.description ?? "",
      location: item.location ?? "",
      scheduledTime: item.scheduledTime ?? "",
      category: item.category ?? "",
      notes: item.notes ?? "",
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!dayId) {
      return;
    }
    setSaving(true);
    const payload = {
      itineraryDayId: dayId,
      title: form.title,
      description: form.description || null,
      location: form.location || null,
      scheduledTime: form.scheduledTime || null,
      category: form.category || null,
      notes: form.notes || null,
    };
    try {
      if (editing) {
        await itinerary.update(editing.id, payload);
      } else {
        await itinerary.create(payload);
      }
      setDayId(null);
      await reloadTrip();
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageState
      loading={itinerary.loading}
      error={itinerary.error}
      empty={itinerary.days.length === 0}
      emptyTitle="O roteiro aparece quando a viagem tem datas."
      onRetry={() => void itinerary.load()}
    >
      <Stack spacing={2}>
        {itinerary.days.map((day) => (
          <Paper key={day.id} elevation={0} sx={{ p: 2.5, borderRadius: 4 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
              <div>
                <Typography variant="h6">Dia {day.dayNumber}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatWeekdayDate(day.date)}
                  {day.isOutOfRange ? " · fora do período atual" : ""}
                </Typography>
              </div>
              <Button onClick={() => openCreate(day.id)}>Adicionar atividade</Button>
            </Stack>
            {day.items.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Nenhuma atividade neste dia.
              </Typography>
            ) : (
              <Stack spacing={1}>
                {day.items.map((item) => (
                  <Stack
                    key={item.id}
                    direction="row"
                    spacing={1}
                    alignItems="flex-start"
                    sx={{ py: 0.5, opacity: item.isCompleted ? 0.7 : 1 }}
                  >
                    <Checkbox
                      checked={item.isCompleted}
                      onChange={() => void itinerary.update(item.id, { isCompleted: !item.isCompleted })}
                    />
                    <Stack sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ textDecoration: item.isCompleted ? "line-through" : "none" }}>
                        {item.scheduledTime ? `${item.scheduledTime} · ` : ""}
                        {item.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {[item.category ? itineraryCategoryLabels[item.category] : null, item.location]
                          .filter(Boolean)
                          .join(" · ")}
                      </Typography>
                    </Stack>
                    <IconButton aria-label="Editar" size="small" onClick={() => openEdit(day.id, item)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      aria-label="Excluir"
                      size="small"
                      onClick={() =>
                        void itinerary.remove(item.id).then(() => reloadTrip())
                      }
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                ))}
              </Stack>
            )}
          </Paper>
        ))}
      </Stack>
      <FormDialog
        open={Boolean(dayId)}
        title={editing ? "Editar atividade" : "Nova atividade"}
        saving={saving}
        onClose={() => setDayId(null)}
        onSubmit={(event) => void handleSubmit(event)}
      >
        <TextField
          label="Título"
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
          required
          fullWidth
          sx={{ mt: 1 }}
        />
        <TextField
          label="Horário"
          type="time"
          value={form.scheduledTime}
          onChange={(event) => setForm({ ...form, scheduledTime: event.target.value })}
          slotProps={{ inputLabel: { shrink: true } }}
          fullWidth
        />
        <TextField
          select
          label="Categoria"
          value={form.category}
          onChange={(event) => setForm({ ...form, category: event.target.value as ItineraryCategory | "" })}
          fullWidth
        >
          <MenuItem value="">Sem categoria</MenuItem>
          {categories.map((item) => (
            <MenuItem key={item} value={item}>
              {itineraryCategoryLabels[item]}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Local"
          value={form.location}
          onChange={(event) => setForm({ ...form, location: event.target.value })}
          fullWidth
        />
        <TextField
          label="Descrição"
          value={form.description}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
          multiline
          minRows={2}
          fullWidth
        />
      </FormDialog>
    </PageState>
  );
}
