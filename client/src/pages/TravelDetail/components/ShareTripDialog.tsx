import { useEffect, useState, type FormEvent } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { FormDialog } from "../../../components/FormDialog";
import { travelService } from "../../../services/travelService";
import type { TripShare } from "../../../types/models";

type ShareTripDialogProps = {
  open: boolean;
  tripId: string;
  shares: TripShare[];
  onClose: () => void;
  onChanged: () => Promise<void>;
};

export function ShareTripDialog({ open, tripId, shares, onClose, onChanged }: ShareTripDialogProps) {
  const [candidates, setCandidates] = useState<TripShare[]>([]);
  const [userId, setUserId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    setError(null);
    setUserId("");
    void travelService
      .shareCandidates()
      .then(setCandidates)
      .catch(() => setError("Não foi possível carregar as pessoas com acesso."));
  }, [open]);

  const available = candidates.filter((candidate) => !shares.some((share) => share.userId === candidate.userId));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await travelService.share(tripId, userId);
      setUserId("");
      await onChanged();
    } catch {
      setError("Não foi possível compartilhar a viagem.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(shareUserId: string) {
    setSaving(true);
    setError(null);
    try {
      await travelService.unshare(tripId, shareUserId);
      await onChanged();
    } catch {
      setError("Não foi possível remover o compartilhamento.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <FormDialog open={open} title="Compartilhar viagem" saving={saving} onClose={onClose} onSubmit={(event) => void handleSubmit(event)}>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Typography variant="body2" color="text.secondary">
        A pessoa escolhida passa a ver esta mesma viagem. Qualquer alteração de um lado aparece para o outro.
      </Typography>
      {available.length > 0 ? (
        <TextField
          select
          label="Compartilhar com"
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
          required
          fullWidth
        >
          {available.map((candidate) => (
            <MenuItem key={candidate.userId} value={candidate.userId}>
              {candidate.label}
            </MenuItem>
          ))}
        </TextField>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {candidates.length === 0
            ? "Crie um acesso em Senhas de acesso para poder compartilhar."
            : "Esta viagem já está compartilhada com todos os acessos disponíveis."}
        </Typography>
      )}
      {shares.length > 0 ? (
        <Stack spacing={1}>
          <Typography variant="subtitle2">Já compartilhada com</Typography>
          {shares.map((share) => (
            <Stack key={share.userId} direction="row" justifyContent="space-between" alignItems="center">
              <Typography>{share.label}</Typography>
              <Button color="error" size="small" disabled={saving} onClick={() => void handleRemove(share.userId)}>
                Remover
              </Button>
            </Stack>
          ))}
        </Stack>
      ) : null}
    </FormDialog>
  );
}
