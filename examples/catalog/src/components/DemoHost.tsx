import type { ComponentType } from "react";

// Every demo, bundled into this one island. Only the browser-test fixture pages
// (src/pages/test/) use it, so the docs pages keep their per-demo islands.
const demos = import.meta.glob<{ default: ComponentType }>("../demos/*/*.tsx", { eager: true });

/** Renders one demo, `<component>/<story>`, alone on the page for a browser test. */
export default function DemoHost({ demo }: { demo: string }) {
  const Demo = demos[`../demos/${demo}.tsx`]?.default;
  if (!Demo) throw new Error(`No demo "${demo}" in src/demos/.`);
  return <Demo />;
}
