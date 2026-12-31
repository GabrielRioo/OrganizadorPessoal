import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { PageHeader } from "../../components/PageHeader";
import { parseMoneyInput } from "../../utils/money";
import { emptyTripForm, TripFormFields, type TripFormState } from "../Travel/components/TripFormFields";
import { travelService } from "../../services/travelService";

export function TravelNewPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<TripFormState>(emptyTripForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const trip = await travelService.create({
        name: form.name,
        destination: form.destination,
        country: form.country,
        state: form.state || null,
        city: form.city || null,
        startDate: form.startDate,
        endDate: form.endDate,
        budget: parseMoneyInput(form.budget),
        notes: form.notes || null,
        status: "PLANNED",
      });
      navigate(`/travel/${trip.id}`, { replace: true });
    } catch {
      setError("Não foi possível criar a viagem. Confira os campos e as datas.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Nova viagem" subtitle="Destino, datas e orçamento. Os dias do roteiro são criados automaticamente." />
      <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, maxWidth: 640 }}>
        <Box component="form" onSubmit={(event) => void handleSubmit(event)}>
          <Stack spacing={2}>
            {error ? <Alert severity="error">{error}</Alert> : null}
            <TripFormFields form={form} onChange={setForm} />
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button onClick={() => navigate("/travel")} disabled={saving}>
                Cancelar
              </Button>
              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? "Salvando..." : "Criar viagem"}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Paper>
    </>
  );
}
