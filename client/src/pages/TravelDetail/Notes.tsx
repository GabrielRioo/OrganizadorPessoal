import { useState, type FormEvent } from "react";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { FormDialog } from "../../components/FormDialog";
import { PageHeader } from "../../components/PageHeader";
import { PageState } from "../../components/PageState";
import type { TripNote } from "../../types/models";
import { useTripNotes } from "./hooks/useTripNotes";
import { useTripOutlet } from "./tripOutlet";

export function TravelNotesPage() {
  const { trip, reloadTrip } = useTripOutlet();
  const notes = useTripNotes(trip.id);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<TripNote | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  function openCreate() {
    setEditing(null);
    setTitle("");
    setContent("");
    setOpen(true);
  }

  function openEdit(item: TripNote) {
    setEditing(item);
    setTitle(item.title ?? "");
    setContent(item.content);
    setOpen(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await notes.update(editing.id, { title: title || null, content });
      } else {
        await notes.create({ title: title || null, content });
      }
      setOpen(false);
      await reloadTrip();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Anotações"
        subtitle="Lembretes e observações desta viagem."
        actionLabel="Nova anotação"
        onAction={openCreate}
      />
      <PageState
        loading={notes.loading}
        error={notes.error}
        empty={notes.items.length === 0}
        emptyTitle="Nenhuma anotação ainda."
        emptyAction="Nova anotação"
        onRetry={() => void notes.load()}
        onEmptyAction={openCreate}
      >
        <Stack spacing={1.5}>
          {notes.items.map((item) => (
            <Paper key={item.id} elevation={0} sx={{ p: 2.5, borderRadius: 4 }}>
              <Stack direction="row" spacing={1} alignItems="flex-start">
                <Stack sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="h6">{item.title || "Sem título"}</Typography>
                  <Typography sx={{ mt: 1, whiteSpace: "pre-wrap" }}>{item.content}</Typography>
                </Stack>
                <IconButton aria-label="Editar" size="small" onClick={() => openEdit(item)}>
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton
                  aria-label="Excluir"
                  size="small"
                  onClick={() => void notes.remove(item.id).then(() => reloadTrip())}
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
        title={editing ? "Editar anotação" : "Nova anotação"}
        saving={saving}
        onClose={() => setOpen(false)}
        onSubmit={(event) => void handleSubmit(event)}
      >
        <TextField
          label="Título"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          fullWidth
          sx={{ mt: 1 }}
        />
        <TextField
          label="Conteúdo"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          required
          multiline
          minRows={4}
          fullWidth
        />
      </FormDialog>
    </>
  );
}
