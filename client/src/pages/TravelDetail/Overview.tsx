import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import { inclusiveDayCount } from "../../utils/dates";
import { tripStatusLabels } from "../../utils/labels";
import { formatMoney } from "../../utils/money";
import { useTripOutlet } from "./tripOutlet";

function SummaryCard({
  label,
  value,
  hint,
  onClick,
}: {
  label: string;
  value: string;
  hint: string;
  onClick?: () => void;
}) {
  const content = (
    <CardContent>
      <Typography variant="overline" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5" sx={{ mt: 0.5 }}>
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        {hint}
      </Typography>
    </CardContent>
  );

  return (
    <Card sx={{ height: "100%" }}>
      {onClick ? <CardActionArea onClick={onClick}>{content}</CardActionArea> : content}
    </Card>
  );
}

export function TravelOverviewPage() {
  const { trip } = useTripOutlet();
  const navigate = useNavigate();
  const days = inclusiveDayCount(trip.startDate, trip.endDate);
  const remaining = trip.budget != null ? trip.budget - trip.expensesTotal : null;
  const checklistHint =
    trip.checklistTotal > 0
      ? `${trip.checklistPrepared} de ${trip.checklistTotal} itens prontos`
      : "Nenhum item ainda";

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      {trip.notes ? (
        <Card>
          <CardContent>
            <Typography variant="overline" color="text.secondary">
              Observações
            </Typography>
            <Typography sx={{ mt: 1, whiteSpace: "pre-wrap" }}>{trip.notes}</Typography>
          </CardContent>
        </Card>
      ) : null}
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
        }}
      >
        <SummaryCard label="Duração" value={`${days} ${days === 1 ? "dia" : "dias"}`} hint={tripStatusLabels[trip.status]} />
        <SummaryCard
          label="Gastos"
          value={formatMoney(trip.expensesTotal) || "R$ 0,00"}
          hint={
            remaining == null
              ? "Sem orçamento definido"
              : remaining < 0
                ? `${formatMoney(Math.abs(remaining))} acima do orçamento`
                : `${formatMoney(remaining)} restantes`
          }
          onClick={() => navigate(`/travel/${trip.id}/expenses`)}
        />
        <SummaryCard
          label="Roteiro"
          value={String(trip.itineraryActivities)}
          hint={trip.itineraryActivities === 1 ? "1 atividade" : "Atividades planejadas"}
          onClick={() => navigate(`/travel/${trip.id}/itinerary`)}
        />
        <SummaryCard
          label="Checklist"
          value={trip.checklistTotal > 0 ? `${Math.round((trip.checklistPrepared / trip.checklistTotal) * 100)}%` : "0%"}
          hint={checklistHint}
          onClick={() => navigate(`/travel/${trip.id}/checklist`)}
        />
        <SummaryCard
          label="Anotações"
          value={String(trip.notesCount)}
          hint={trip.notesCount === 1 ? "1 anotação" : "Anotações da viagem"}
          onClick={() => navigate(`/travel/${trip.id}/notes`)}
        />
      </Box>
    </Box>
  );
}
