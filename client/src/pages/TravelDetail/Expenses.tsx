import { useMemo, useState, type FormEvent } from "react";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { FormDialog } from "../../components/FormDialog";
import { PageHeader } from "../../components/PageHeader";
import { PageState } from "../../components/PageState";
import type { ExpenseCategory, PaymentMethod, TripExpense } from "../../types/models";
import { formatDate, todayIso } from "../../utils/dates";
import { expenseCategoryLabels, paymentMethodLabels } from "../../utils/labels";
import { formatMoney, moneyInputValue, parseMoneyInput } from "../../utils/money";
import { useTripExpenses } from "./hooks/useTripExpenses";
import { useTripOutlet } from "./tripOutlet";

const categories: ExpenseCategory[] = [
  "LODGING",
  "TRANSPORT",
  "FOOD",
  "ACTIVITIES",
  "TICKETS",
  "SHOPPING",
  "TAXI",
  "FUEL",
  "FEES",
  "OTHER",
];
const methods: PaymentMethod[] = ["CASH", "DEBIT", "CREDIT", "PIX", "TRANSFER", "OTHER"];

export function TravelExpensesPage() {
  const { trip, reloadTrip } = useTripOutlet();
  const expenses = useTripExpenses(trip.id);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<TripExpense | null>(null);
  const [filter, setFilter] = useState<ExpenseCategory | "">("");
  const defaultDate =
    todayIso() >= trip.startDate && todayIso() <= trip.endDate ? todayIso() : trip.startDate;
  const [form, setForm] = useState({
    description: "",
    amount: "",
    date: defaultDate,
    category: "FOOD" as ExpenseCategory,
    location: "",
    paymentMethod: "" as PaymentMethod | "",
    notes: "",
  });

  const visible = useMemo(
    () => (filter ? expenses.items.filter((item) => item.category === filter) : expenses.items),
    [expenses.items, filter],
  );
  const total = expenses.items.reduce((sum, item) => sum + item.amount, 0);
  const remaining = trip.budget != null ? trip.budget - total : null;

  function openCreate() {
    setEditing(null);
    setForm({
      description: "",
      amount: "",
      date: defaultDate,
      category: "FOOD",
      location: "",
      paymentMethod: "",
      notes: "",
    });
    setOpen(true);
  }

  function openEdit(item: TripExpense) {
    setEditing(item);
    setForm({
      description: item.description,
      amount: moneyInputValue(item.amount),
      date: item.date,
      category: item.category,
      location: item.location ?? "",
      paymentMethod: item.paymentMethod ?? "",
      notes: item.notes ?? "",
    });
    setOpen(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const amount = parseMoneyInput(form.amount);
    if (amount == null) {
      return;
    }
    setSaving(true);
    const payload = {
      description: form.description,
      amount,
      date: form.date,
      category: form.category,
      location: form.location || null,
      paymentMethod: form.paymentMethod || null,
      notes: form.notes || null,
    };
    try {
      if (editing) {
        await expenses.update(editing.id, payload);
      } else {
        await expenses.create(payload);
      }
      setOpen(false);
      await reloadTrip();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Gastos" subtitle="O que já foi gasto nesta viagem." actionLabel="Novo gasto" onAction={openCreate} />
      <PageState
        loading={expenses.loading}
        error={expenses.error}
        empty={expenses.items.length === 0}
        emptyTitle="Nenhum gasto lançado ainda."
        emptyAction="Novo gasto"
        onRetry={() => void expenses.load()}
        onEmptyAction={openCreate}
      >
        <Paper elevation={0} sx={{ p: 2.5, borderRadius: 4, mb: 2 }}>
          <Typography variant="h5">{formatMoney(total)}</Typography>
          <Typography variant="body2" color="text.secondary">
            {trip.budget != null
              ? remaining != null && remaining < 0
                ? `${formatMoney(Math.abs(remaining))} acima do orçamento de ${formatMoney(trip.budget)}`
                : `${formatMoney(remaining)} restantes de ${formatMoney(trip.budget)}`
              : "Sem orçamento definido"}
          </Typography>
        </Paper>
        <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: "wrap", gap: 1 }}>
          <Chip label="Todos" color={!filter ? "primary" : "default"} onClick={() => setFilter("")} />
          {categories.map((item) => (
            <Chip
              key={item}
              label={expenseCategoryLabels[item]}
              color={filter === item ? "primary" : "default"}
              onClick={() => setFilter(item)}
            />
          ))}
        </Stack>
        <Stack spacing={1}>
          {visible.map((item) => (
            <Paper key={item.id} elevation={0} sx={{ p: 2, borderRadius: 3 }}>
              <Stack direction="row" spacing={1} alignItems="flex-start">
                <Stack sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 650 }}>{item.description}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {[formatDate(item.date), expenseCategoryLabels[item.category], item.paymentMethod ? paymentMethodLabels[item.paymentMethod] : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </Typography>
                </Stack>
                <Typography sx={{ fontWeight: 650 }}>{formatMoney(item.amount)}</Typography>
                <IconButton aria-label="Editar" size="small" onClick={() => openEdit(item)}>
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton
                  aria-label="Excluir"
                  size="small"
                  onClick={() => void expenses.remove(item.id).then(() => reloadTrip())}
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
        title={editing ? "Editar gasto" : "Novo gasto"}
        saving={saving}
        onClose={() => setOpen(false)}
        onSubmit={(event) => void handleSubmit(event)}
      >
        <TextField
          label="Descrição"
          value={form.description}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
          required
          fullWidth
          sx={{ mt: 1 }}
        />
        <TextField
          label="Valor"
          value={form.amount}
          onChange={(event) => setForm({ ...form, amount: event.target.value })}
          required
          fullWidth
        />
        <TextField
          label="Data"
          type="date"
          value={form.date}
          onChange={(event) => setForm({ ...form, date: event.target.value })}
          required
          slotProps={{ inputLabel: { shrink: true } }}
          fullWidth
        />
        <TextField
          select
          label="Categoria"
          value={form.category}
          onChange={(event) => setForm({ ...form, category: event.target.value as ExpenseCategory })}
          fullWidth
        >
          {categories.map((item) => (
            <MenuItem key={item} value={item}>
              {expenseCategoryLabels[item]}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Pagamento"
          value={form.paymentMethod}
          onChange={(event) => setForm({ ...form, paymentMethod: event.target.value as PaymentMethod | "" })}
          fullWidth
        >
          <MenuItem value="">Não informado</MenuItem>
          {methods.map((item) => (
            <MenuItem key={item} value={item}>
              {paymentMethodLabels[item]}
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
          label="Notas"
          value={form.notes}
          onChange={(event) => setForm({ ...form, notes: event.target.value })}
          multiline
          minRows={2}
          fullWidth
        />
      </FormDialog>
    </>
  );
}
