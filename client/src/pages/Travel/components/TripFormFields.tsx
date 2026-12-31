import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import type { TripStatus } from "../../../types/models";
import { tripStatusLabels } from "../../../utils/labels";

export type TripFormState = {
  name: string;
  destination: string;
  country: string;
  state: string;
  city: string;
  startDate: string;
  endDate: string;
  budget: string;
  notes: string;
  status: TripStatus;
};

export const emptyTripForm: TripFormState = {
  name: "",
  destination: "",
  country: "Brasil",
  state: "",
  city: "",
  startDate: "",
  endDate: "",
  budget: "",
  notes: "",
  status: "PLANNED",
};

const statuses: TripStatus[] = ["PLANNED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

type TripFormFieldsProps = {
  form: TripFormState;
  onChange: (form: TripFormState) => void;
  showStatus?: boolean;
};

export function TripFormFields({ form, onChange, showStatus = false }: TripFormFieldsProps) {
  return (
    <>
      <TextField
        label="Nome da viagem"
        value={form.name}
        onChange={(event) => onChange({ ...form, name: event.target.value })}
        required
        fullWidth
        sx={{ mt: 1 }}
      />
      <TextField
        label="Destino"
        value={form.destination}
        onChange={(event) => onChange({ ...form, destination: event.target.value })}
        required
        fullWidth
      />
      <TextField
        label="País"
        value={form.country}
        onChange={(event) => onChange({ ...form, country: event.target.value })}
        required
        fullWidth
      />
      <TextField
        label="Estado"
        value={form.state}
        onChange={(event) => onChange({ ...form, state: event.target.value })}
        fullWidth
      />
      <TextField
        label="Cidade"
        value={form.city}
        onChange={(event) => onChange({ ...form, city: event.target.value })}
        fullWidth
      />
      <TextField
        label="Início"
        type="date"
        value={form.startDate}
        onChange={(event) => onChange({ ...form, startDate: event.target.value })}
        required
        slotProps={{ inputLabel: { shrink: true } }}
        fullWidth
      />
      <TextField
        label="Fim"
        type="date"
        value={form.endDate}
        onChange={(event) => onChange({ ...form, endDate: event.target.value })}
        required
        slotProps={{ inputLabel: { shrink: true } }}
        fullWidth
      />
      <TextField
        label="Orçamento"
        value={form.budget}
        onChange={(event) => onChange({ ...form, budget: event.target.value })}
        fullWidth
      />
      {showStatus ? (
        <TextField
          select
          label="Status"
          value={form.status}
          onChange={(event) => onChange({ ...form, status: event.target.value as TripStatus })}
          fullWidth
        >
          {statuses.map((item) => (
            <MenuItem key={item} value={item}>
              {tripStatusLabels[item]}
            </MenuItem>
          ))}
        </TextField>
      ) : null}
      <TextField
        label="Observações"
        value={form.notes}
        onChange={(event) => onChange({ ...form, notes: event.target.value })}
        multiline
        minRows={2}
        fullWidth
      />
    </>
  );
}

export function tripFormFromTrip(trip: {
  name: string;
  destination: string;
  country: string;
  state: string | null;
  city: string | null;
  startDate: string;
  endDate: string;
  budget: number | null;
  notes: string | null;
  status: TripStatus;
}): TripFormState {
  return {
    name: trip.name,
    destination: trip.destination,
    country: trip.country,
    state: trip.state ?? "",
    city: trip.city ?? "",
    startDate: trip.startDate.slice(0, 10),
    endDate: trip.endDate.slice(0, 10),
    budget: trip.budget != null ? String(trip.budget).replace(".", ",") : "",
    notes: trip.notes ?? "",
    status: trip.status,
  };
}
