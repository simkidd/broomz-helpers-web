"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button, Input, Select } from "@/components/ui";
import type { BookingField } from "@/lib/api/types";

const TYPES: BookingField["type"][] = [
  "text",
  "textarea",
  "number",
  "select",
  "multiselect",
  "date",
  "time",
  "boolean",
  "phone",
];

/** Lets admins configure what customers must tell us when booking this service. */
export function FieldBuilder({
  fields,
  onChange,
}: {
  fields: BookingField[];
  onChange: (f: BookingField[]) => void;
}) {
  const set = (i: number, p: Partial<BookingField>) =>
    onChange(fields.map((f, n) => (n === i ? { ...f, ...p } : f)));
  return (
    <div className="space-y-3">
      {fields.length === 0 && (
        <p className="text-sm text-muted">
          No extra requirements. Customers only give contact details and
          location.
        </p>
      )}
      {fields.map((f, i) => (
        <div
          key={i}
          className="grid gap-2 border border-line bg-paper p-3 sm:grid-cols-12"
        >
          <Input
            className="sm:col-span-4"
            aria-label="Label"
            placeholder="Label shown to customer"
            value={f.label}
            onChange={(e) =>
              set(i, {
                label: e.target.value,
                ...(f.key.startsWith("field") || !f.key
                  ? { key: toKey(e.target.value) || `field${i + 1}` }
                  : {}),
              })
            }
          />
          <Input
            className="sm:col-span-2"
            aria-label="Key"
            placeholder="key"
            value={f.key}
            onChange={(e) =>
              set(i, { key: e.target.value.replace(/[^a-zA-Z0-9_]/g, "") })
            }
          />
          <Select
            className="sm:col-span-2"
            aria-label="Type"
            value={f.type}
            onChange={(e) =>
              set(i, { type: e.target.value as BookingField["type"] })
            }
          >
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={f.required}
              onChange={(e) => set(i, { required: e.target.checked })}
              className="accent-[#071B3B]"
            />
            Required
          </label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="sm:col-span-2"
            surfaceClassName="text-red-700"
            onClick={() => onChange(fields.filter((_, n) => n !== i))}
          >
            <Trash2 className="size-4" aria-hidden />
            Remove
          </Button>
          {(f.type === "select" || f.type === "multiselect") && (
            <Input
              className="sm:col-span-12"
              aria-label="Options"
              placeholder="Options, separated by commas"
              value={(f.options ?? []).join(", ")}
              onChange={(e) =>
                set(i, {
                  options: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          )}
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          onChange([
            ...fields,
            {
              key: `field${fields.length + 1}`,
              label: "",
              type: "text",
              required: false,
            },
          ])
        }
      >
        <Plus className="size-4" aria-hidden />
        Add requirement
      </Button>
    </div>
  );
}

const toKey = (label: string) => {
  const words = label
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const k = words
    .map((w, i) =>
      i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase(),
    )
    .join("");
  return /^[a-zA-Z]/.test(k) ? k.slice(0, 40) : "";
};
