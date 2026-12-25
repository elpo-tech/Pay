import { Link, useForm } from "@inertiajs/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const presets = ["Regular", "VIP", "VVIP", "Early Bird", "Student", "Group", "Free"];
const chip = "rounded-full border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:border-brand-500 hover:text-brand-500 dark:border-gray-700 dark:text-gray-300";
const money = (value) => `KES ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

const newType = (name = "") => ({
  id: null,
  key: crypto.randomUUID(),
  name,
  price: name === "Free" ? "0" : "",
  quantity: "",
  admits: name === "Group" ? "5" : "1",
  max_per_order: "10",
  benefits: "",
  sold: 0,
});

export default function TicketsStep({ event }) {
  const form = useForm({
    fee_mode: event.fee_mode ?? "absorb",
    types: event.types.map((t) => ({ ...t, key: String(t.id), benefits: t.benefits ?? "" })),
  });
  const { types, fee_mode: feeMode } = form.data;

  const change = (index, name, value) =>
    form.setData("types", types.map((t, i) => (i === index ? { ...t, [name]: value } : t)));

  const save = (e) => {
    e.preventDefault();
    form.post(`/tickets/${event.id}/types`, { preserveScroll: true });
  };

  const field = (index, name, title, props = {}) => (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">{title}</span>
      <Input {...props} value={types[index][name]} onChange={(e) => change(index, name, e.target.value)} />
      {form.errors[`types.${index}.${name}`] && (
        <span className="mt-1 block text-sm text-red-500">{form.errors[`types.${index}.${name}`]}</span>
      )}
    </label>
  );

  const summary = (price) => {
    const cents = Math.round(Number(price) * 100);
    if (!cents) return "Free ticket, no fee.";
    const fee = Math.round(cents * 0.05);
    return feeMode === "pass"
      ? `Buyer pays ${money((cents + fee) / 100)}, you receive ${money(cents / 100)}.`
      : `Buyer pays ${money(cents / 100)}, you receive ${money((cents - fee) / 100)}.`;
  };

  return (
    <form onSubmit={save} noValidate>
      <div className="space-y-5 px-5 py-6 sm:px-8">
        <div className="flex flex-wrap gap-2">
          {presets
            .filter((p) => !types.some((t) => t.name.toLowerCase() === p.toLowerCase()))
            .map((p) => (
              <button key={p} type="button" className={chip} onClick={() => form.setData("types", [...types, newType(p)])}>
                + {p}
              </button>
            ))}
          <button type="button" className={chip} onClick={() => form.setData("types", [...types, newType()])}>
            + Your own
          </button>
        </div>

        {types.length === 0 && (
          <p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500 dark:border-gray-700">
            Add your first ticket type using the buttons above.
          </p>
        )}
        {form.errors.types && <p className="text-sm text-red-500">{form.errors.types}</p>}

        {types.map((type, i) => (
          <div key={type.key} className="space-y-4 rounded-xl border border-gray-200 p-4 sm:p-5 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 dark:text-white/90">{type.name || "New ticket"}</h3>
              {type.sold > 0 ? (
                <span className="text-sm text-gray-500">{type.sold} sold</span>
              ) : (
                <button type="button" className="text-sm text-red-500"
                  onClick={() => form.setData("types", types.filter((_, x) => x !== i))}>
                  Remove
                </button>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {field(i, "name", "Name", { maxLength: 40 })}
              {field(i, "price", "Price (KES)", { type: "number", min: 0, disabled: type.sold > 0 })}
              {field(i, "quantity", "Quantity", { type: "number", min: 1 })}
              {field(i, "admits", "People per ticket", { type: "number", min: 1 })}
              {field(i, "max_per_order", "Max per order", { type: "number", min: 1 })}
              {field(i, "benefits", "Benefits (optional)", { placeholder: "Front row" })}
            </div>
            {type.price !== "" && <p className="text-sm text-gray-500">{summary(type.price)}</p>}
          </div>
        ))}

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Who pays the 5% fee?</span>
          <select value={feeMode} onChange={(e) => form.setData("fee_mode", e.target.value)}
            className="w-full rounded-[10px] border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90">
            <option value="absorb">I pay it from my earnings</option>
            <option value="pass">The buyer pays it on top of the price</option>
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4 sm:px-8 dark:border-gray-800">
        <Link href={`/tickets/${event.id}/edit?step=3`} className="text-sm font-medium text-gray-500">← Back</Link>
        <Button type="submit" disabled={form.processing}>{form.processing ? "Saving…" : "Save and continue"}</Button>
      </div>
    </form>
  );
}