import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { ItemCard } from "../../components/ItemCard";
import { ListLayoutToggle } from "../../components/ListLayoutToggle";
import { PageHeader } from "../../components/PageHeader";
import { PageState } from "../../components/PageState";
import { StaggeredList } from "../../components/StaggeredList";
import { StatusChip } from "../../components/StatusChip";
import { useListLayout } from "../../hooks/useListLayout";
import type { TripScope } from "../../types/models";
import { formatDateRange } from "../../utils/dates";
import { tripStatusLabels } from "../../utils/labels";
import { formatMoney } from "../../utils/money";
import { tripStatusTone } from "../../utils/statusVisuals";
import { useTravels } from "./hooks/useTravels";

const scopes: Array<{ value: TripScope; label: string }> = [
  { value: "", label: "Todas" },
  { value: "upcoming", label: "Futuras" },
  { value: "done", label: "Feitas" },
  { value: "cancelled", label: "Canceladas" },
];

function locationLabel(trip: { destination: string; city: string | null; state: string | null; country: string }) {
  return [trip.city || trip.destination, trip.state, trip.country].filter(Boolean).join(" · ");
}

export function TravelPage() {
  const navigate = useNavigate();
  const { items, loading, error, q, scope, setQuery, setScope, load, remove } = useTravels();
  const { layout, setLayout } = useListLayout("travel");

  return (
    <>
      <PageHeader
        title="Viagens"
        subtitle="Viagens futuras e feitas, com roteiro, mala, gastos e anotações."
        actionLabel="Nova viagem"
        onAction={() => navigate("/travel/new")}
        extra={
          <>
            <Button onClick={() => navigate("/travel/packing")}>Checklist geral</Button>
            <ListLayoutToggle value={layout} onChange={setLayout} />
          </>
        }
      />
      <TextField
        label="Buscar por nome, destino, país ou cidade"
        value={q}
        onChange={(event) => setQuery(event.target.value)}
        fullWidth
        sx={{ mb: 2 }}
      />
      <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: "wrap", gap: 1 }}>
        {scopes.map((item) => (
          <Chip
            key={item.label}
            label={item.label}
            color={scope === item.value ? "primary" : "default"}
            onClick={() => setScope(item.value)}
          />
        ))}
      </Stack>
      <PageState
        loading={loading}
        error={error}
        empty={items.length === 0}
        emptyTitle="Nenhuma viagem cadastrada ainda."
        emptyAction="Nova viagem"
        onRetry={() => void load()}
        onEmptyAction={() => navigate("/travel/new")}
      >
        <StaggeredList variant={layout}>
          {items.map((item) => (
            <Box
              key={item.id}
              onClick={() => navigate(`/travel/${item.id}`)}
              sx={{ cursor: "pointer", height: "100%" }}
            >
              <ItemCard
                title={item.name}
                subtitle={`${locationLabel(item)} · ${formatDateRange(item.startDate, item.endDate)}`}
                notes={item.notes}
                extra={
                  item.budget != null || item.expensesTotal > 0 ? (
                    <StatusChip
                      label={
                        item.budget != null
                          ? `${formatMoney(item.expensesTotal)} de ${formatMoney(item.budget)}`
                          : formatMoney(item.expensesTotal)
                      }
                      tone={item.budget != null && item.expensesTotal > item.budget ? "warning" : "info"}
                    />
                  ) : null
                }
                onEdit={() => navigate(`/travel/${item.id}/edit`)}
                onDelete={item.isOwner ? () => void remove(item.id) : undefined}
              >
                <StatusChip label={tripStatusLabels[item.status]} tone={tripStatusTone(item.status)} />
                {!item.isOwner ? <StatusChip label="Compartilhada" tone="info" /> : null}
              </ItemCard>
            </Box>
          ))}
        </StaggeredList>
      </PageState>
    </>
  );
}
