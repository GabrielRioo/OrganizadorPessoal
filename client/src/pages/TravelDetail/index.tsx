import { useState } from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import { PageHeader } from "../../components/PageHeader";
import { PageState } from "../../components/PageState";
import { StatusChip } from "../../components/StatusChip";
import { travelService } from "../../services/travelService";
import { formatDateRange } from "../../utils/dates";
import { tripStatusLabels } from "../../utils/labels";
import { tripStatusTone } from "../../utils/statusVisuals";
import { ShareTripDialog } from "./components/ShareTripDialog";
import { useTripDetail } from "./hooks/useTripDetail";

const tabs = [
  { path: "", label: "Visão geral" },
  { path: "itinerary", label: "Roteiro" },
  { path: "checklist", label: "Checklist" },
  { path: "expenses", label: "Gastos" },
  { path: "notes", label: "Anotações" },
];

export function TravelDetailLayout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { trip, loading, error, load } = useTripDetail(id);
  const [shareOpen, setShareOpen] = useState(false);
  const currentTab =
    tabs.find((tab) => tab.path && location.pathname.endsWith(`/${tab.path}`))?.path ?? "";

  async function handleDelete() {
    if (!trip) {
      return;
    }
    await travelService.remove(trip.id);
    navigate("/travel", { replace: true });
  }

  async function handleLeave() {
    if (!trip) {
      return;
    }
    await travelService.leave(trip.id);
    navigate("/travel", { replace: true });
  }

  return (
    <PageState loading={loading} error={error} empty={!trip} emptyTitle="Viagem não encontrada." onRetry={() => void load()}>
      {trip ? (
        <>
          <PageHeader
            title={trip.name}
            subtitle={[trip.destination, trip.city !== trip.destination ? trip.city : null, trip.state, trip.country]
              .filter(Boolean)
              .join(" · ")}
            extra={
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Button onClick={() => navigate("/travel")}>Voltar</Button>
                <Button variant="outlined" onClick={() => navigate(`/travel/${trip.id}/edit`)}>
                  Editar
                </Button>
                {trip.isOwner ? (
                  <Button variant="outlined" onClick={() => setShareOpen(true)}>
                    Compartilhar
                  </Button>
                ) : null}
                {trip.isOwner ? (
                  <Button color="error" onClick={() => void handleDelete()}>
                    Excluir
                  </Button>
                ) : (
                  <Button color="error" onClick={() => void handleLeave()}>
                    Sair
                  </Button>
                )}
              </Stack>
            }
          />
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2, flexWrap: "wrap" }}>
            <StatusChip label={tripStatusLabels[trip.status]} tone={tripStatusTone(trip.status)} />
            {!trip.isOwner ? <StatusChip label="Compartilhada com você" tone="info" /> : null}
            {trip.isOwner && trip.shares.length > 0 ? (
              <StatusChip
                label={trip.shares.length === 1 ? `Com ${trip.shares[0].label}` : `Com ${trip.shares.length} pessoas`}
                tone="info"
              />
            ) : null}
            <Typography variant="body2" color="text.secondary">
              {formatDateRange(trip.startDate, trip.endDate)}
            </Typography>
          </Stack>
          <Tabs
            value={currentTab}
            onChange={(_event, value: string) => navigate(value ? `/travel/${trip.id}/${value}` : `/travel/${trip.id}`)}
            variant="scrollable"
            allowScrollButtonsMobile
            sx={{ mb: 3 }}
          >
            {tabs.map((tab) => (
              <Tab key={tab.label} value={tab.path} label={tab.label} />
            ))}
          </Tabs>
          <Outlet context={{ trip, reloadTrip: () => load(true) }} />
          {trip.isOwner ? (
            <ShareTripDialog
              open={shareOpen}
              tripId={trip.id}
              shares={trip.shares}
              onClose={() => setShareOpen(false)}
              onChanged={() => load(true)}
            />
          ) : null}
        </>
      ) : null}
    </PageState>
  );
}
