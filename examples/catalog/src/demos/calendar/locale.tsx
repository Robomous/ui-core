import { Calendar } from "@robomous/ui-core";

/** The month, the weekdays and the names a screen reader hears come from `Intl` for the `locale`, and the week starts on `weekStartsOn`. The words of the two buttons are props. */
export default function Locale() {
  return (
    <div className="rounded-lg border p-3">
      <Calendar
        today="2026-12-16"
        defaultValue="2026-12-18"
        locale="es-MX"
        weekStartsOn={1}
        previousMonthLabel="Mes anterior"
        nextMonthLabel="Mes siguiente"
      />
    </div>
  );
}
