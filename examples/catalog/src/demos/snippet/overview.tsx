import { Snippet } from "@robomous/ui-core";

/** One command per snippet: the `$` prompt is drawn, never copied, and the copy button confirms. */
export default function Overview() {
  return (
    <Snippet
      className="w-full max-w-lg"
      text="pnpm add @robomous/ui-core --save-exact --filter ./packages/app"
    />
  );
}
