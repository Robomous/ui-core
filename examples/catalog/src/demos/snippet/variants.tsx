import { Snippet } from "@robomous/ui-core";

const rows = [
  { variant: "default", text: "npm install" },
  { variant: "inverted", text: "npm run build" },
  { variant: "info", text: "npm run build --dry-run" },
  { variant: "success", text: "npm run deploy" },
  { variant: "warning", text: "npm update --latest" },
  { variant: "error", text: "npm uninstall --save @robomous/ui-core" },
] as const;

/** The default is a bordered line; `inverted` sets one command apart; status variants carry a role's colour. */
export default function Variants() {
  return (
    <div className="grid w-full max-w-xl grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3">
      {rows.map(({ variant, text }) => (
        <div key={variant} className="contents">
          <span className="font-mono text-xs text-muted-foreground">{variant}</span>
          <Snippet
            className="w-full"
            variant={variant}
            text={text}
            copyLabel={`Copy the ${variant} command`}
          />
        </div>
      ))}
    </div>
  );
}
