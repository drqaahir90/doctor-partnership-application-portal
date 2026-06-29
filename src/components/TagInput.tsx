import { useState } from "react";
import { useI18n } from "../lib/i18n";

interface Props {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
}

export function TagInput({ value, onChange, placeholder, suggestions }: Props) {
  const { t } = useI18n();
  const [input, setInput] = useState("");

  function add(v: string) {
    const clean = v.trim();
    if (!clean) return;
    if (value.includes(clean)) return;
    onChange([...value, clean]);
    setInput("");
  }
  function remove(v: string) {
    onChange(value.filter((x) => x !== v));
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 min-h-[2.25rem] p-2 rounded-xl border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-medblue/30">
        {value.map((v) => (
          <span
            key={v}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-medblue/10 text-medblue text-xs font-semibold"
          >
            {v}
            <button
              type="button"
              onClick={() => remove(v)}
              className="text-medblue/70 hover:text-medblue"
              aria-label="remove"
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(input);
            } else if (e.key === "Backspace" && !input && value.length) {
              remove(value[value.length - 1]);
            }
          }}
          placeholder={placeholder || t("typeAndEnter")}
          className="flex-1 min-w-[8rem] bg-transparent outline-none text-sm py-1"
        />
        <button
          type="button"
          onClick={() => add(input)}
          className="text-xs font-semibold text-turquoise hover:text-turquoise-dark px-2"
        >
          {t("addItem")}
        </button>
      </div>
      {suggestions && suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {suggestions
            .filter((s) => !value.includes(s))
            .slice(0, 8)
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => add(s)}
                className="text-xs px-2 py-1 rounded-full border border-slate-200 text-slate-600 hover:border-turquoise hover:text-turquoise"
              >
                + {s}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
