import { useEffect, useState } from "react";

/** Two counters fed the same numbers: proportional digits make the row shiver; tabular ones hold still. */
export default function Numbers() {
  const [count, setCount] = useState(1184);

  useEffect(() => {
    const timer = setInterval(
      () => setCount((n) => (n > 9800 ? 1184 : n + 1 + Math.floor(Math.random() * 37))),
      90,
    );
    return () => clearInterval(timer);
  }, []);

  const value = count.toLocaleString("en-US");
  return (
    <div className="grid w-full max-w-md gap-6 sm:grid-cols-2">
      {(
        [
          ["proportional", ""],
          ["tabular-nums", "tabular-nums"],
        ] as const
      ).map(([label, numeric]) => (
        <div key={label} className="flex flex-col gap-1">
          <span className="font-mono text-[0.625rem] text-muted-foreground">{label}</span>
          <span className={`text-2xl font-semibold tracking-tight ${numeric}`}>{value}</span>
        </div>
      ))}
    </div>
  );
}
