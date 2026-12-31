import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { PageHeader } from "../../components/PageHeader";
import { PageState } from "../../components/PageState";
import { travelService } from "../../services/travelService";
import { parseMoneyInput } from "../../utils/money";
import { emptyTripForm, tripFormFromTrip, TripFormFields, type TripFormState } from "../Travel/components/TripFormFields";

export function TravelEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<TripFormState>(emptyTripForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      return;
    }
    setLoading(true);
    void travelService
      .get(id)
      .then((trip) => {
        setForm(tripFormFromTrip(trip));
        setLoadError(null);
      })
      .catch(() => setLoadError("Não foi possível carregar a viagem."))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!id) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await travelService.update(id, {
        name: form.name,
        destination: form.destination,
        country: form.country,
        state: form.state || null,
        city: form.city || null,
        startDate: form.startDate,
        endDate: form.endDate,
        budget: parseMoneyInput(form.budget),
        notes: form.notes || null,
        status: form.status,
      });
      navigate(`/travel/${id}`, { replace: true });
    } catch {
      setError("Não foi possível salvar a viagem. Confira os campos e as datas.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Editar viagem" subtitle="Atualize destino, datas, orçamento e status." />
      <PageState
        loading={loading}
        error={loadError}
        empty={false}
        emptyTitle=""
        onRetry={() => window.location.reload()}
      >
        <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, maxWidth: 640 }}>
          <Box component="form" onSubmit={(event) => void handleSubmit(event)}>
            <Stack spacing={2}>
              {error ? <Alert severity="error">{error}</Alert> : null}
              <TripFormFields form={form} onChange={setForm} showStatus />
              <Stack direction="row" spacing={1} justifyContent="flex-end">
                <Button onClick={() => navigate(id ? `/travel/${id}` : "/travel")} disabled={saving}>
                  Cancelar
                </Button>
                <Button type="submit" variant="contained" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar"}
                </Button>
              </Stack>
            </Stack>
          </Box>
        </Paper>
      </PageState>
    </>
  );
}
