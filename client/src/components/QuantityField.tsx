import { useEffect, useState } from "react";
import TextField from "@mui/material/TextField";

type QuantityFieldProps = {
  value: number;
  itemName: string;
  disabled?: boolean;
  onCommit: (quantity: number) => void;
};

export function QuantityField({ value, itemName, disabled, onCommit }: QuantityFieldProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  function commit() {
    const next = Number(draft);
    if (!Number.isInteger(next) || next < 1 || next > 999) {
      setDraft(String(value));
      return;
    }
    if (next !== value) {
      onCommit(next);
    }
  }

  return (
    <TextField
      type="number"
      size="small"
      value={draft}
      disabled={disabled}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          (event.target as HTMLInputElement).blur();
        }
      }}
      slotProps={{
        htmlInput: {
          min: 1,
          max: 999,
          "aria-label": `Quantidade de ${itemName}`,
        },
      }}
      sx={{
        width: 56,
        "& .MuiOutlinedInput-root": {
          borderRadius: 1.5,
          height: 40,
        },
        "& input": {
          textAlign: "center",
          px: 0.5,
          py: 0.75,
          MozAppearance: "textfield",
        },
        "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button": {
          WebkitAppearance: "none",
          margin: 0,
        },
      }}
    />
  );
}
