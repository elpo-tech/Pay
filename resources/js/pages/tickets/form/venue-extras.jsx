import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function VenueExtras({ form }) {
    const {
        map_query: place,
        by_day: byDay,
        days,
        starts_at: starts,
        ends_at: ends,
    } = form.data;
    const errors = form.errors;

    const change = (i, name, value) =>
        form.setData(
            "days",
            days.map((d, x) => (x === i ? { ...d, [name]: value } : d)),
        );

    // Fills one row for every date between the start and the end.
    const fill = () => {
        if (!starts || !ends) return;
        const rows = [];
        const day = new Date(`${starts.slice(0, 10)}T12:00:00Z`);
        while (
            day.toISOString().slice(0, 10) <= ends.slice(0, 10) &&
            rows.length < 31
        ) {
            const date = day.toISOString().slice(0, 10);
            rows.push(
                days.find((d) => d.date === date) ?? { date, capacity: "" },
            );
            day.setUTCDate(day.getUTCDate() + 1);
        }
        form.setData("days", rows);
    };

    return (
        <>
            <div>
                <label
                    htmlFor="map"
                    className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                    Google Maps Location (Optional)
                </label>
                <Input
                    id="map"
                    value={place}
                    onChange={(e) => form.setData("map_query", e.target.value)}
                    placeholder="Place Name, Or Coordinates Like -0.3193, 37.6575"
                />
                {errors.map_query && (
                    <p className="mt-1 text-sm text-red-500">
                        {errors.map_query}
                    </p>
                )}
                {place && (
                    <a
                        className="mt-1 inline-block text-sm text-brand-500"
                        target="_blank"
                        rel="noreferrer"
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`}
                    >
                        Check This Location On Google Maps
                    </a>
                )}
            </div>

            <div className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <input
                        type="checkbox"
                        checked={byDay}
                        onChange={(e) =>
                            form.setData("by_day", e.target.checked)
                        }
                    />
                    Sell Tickets By Day, With A Limit For Each Day
                </label>

                {byDay && (
                    <>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={fill}
                        >
                            Add The Event Dates
                        </Button>
                        {days.map((d, i) => (
                            <div
                                key={d.date}
                                className="flex flex-wrap items-center gap-3"
                            >
                                <span className="w-32 text-sm text-gray-600 dark:text-gray-300">
                                    {new Date(`${d.date}T12:00:00`)
                                        .toDateString()
                                        .slice(0, 10)}
                                </span>
                                <Input
                                    type="number"
                                    min={1}
                                    className="w-40"
                                    placeholder="Day Limit"
                                    aria-label={`Limit For ${d.date}`}
                                    value={d.capacity}
                                    onChange={(e) =>
                                        change(i, "capacity", e.target.value)
                                    }
                                />
                                {d.sold > 0 && (
                                    <span className="text-sm text-gray-500">
                                        {d.sold} Sold
                                    </span>
                                )}
                                <button
                                    type="button"
                                    className="text-sm text-red-500"
                                    onClick={() =>
                                        form.setData(
                                            "days",
                                            days.filter((_, x) => x !== i),
                                        )
                                    }
                                >
                                    Remove
                                </button>
                                {(errors[`days.${i}.capacity`] ||
                                    errors[`days.${i}.date`]) && (
                                    <p className="w-full text-sm text-red-500">
                                        {errors[`days.${i}.capacity`] ||
                                            errors[`days.${i}.date`]}
                                    </p>
                                )}
                            </div>
                        ))}
                        {errors.days && (
                            <p className="text-sm text-red-500">
                                {errors.days}
                            </p>
                        )}
                    </>
                )}
            </div>
        </>
    );
}
