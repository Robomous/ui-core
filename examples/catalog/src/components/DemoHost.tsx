import { useEffect, useState, type ComponentType } from "react";

// Every demo, as a lazy import: a fixture page loads only the demo it shows.
// Only the browser-test fixture pages (src/pages/test/) use this; the docs pages
// keep their per-demo islands.
const demos = import.meta.glob<{ default: ComponentType }>("../demos/*/*.tsx");

/**
 * Renders one demo, `<component>/<story>`, alone on the page for a browser
 * test. Once the demo has rendered it sets `data-demo-ready` on `<body>`, which
 * is what the tests wait for (`openDemo` in tests/browser/fixture.ts).
 */
export default function DemoHost({ demo }: { demo: string }) {
  const [Demo, setDemo] = useState<ComponentType | null>(null);

  useEffect(() => {
    const load = demos[`../demos/${demo}.tsx`];
    if (!load) throw new Error(`No demo "${demo}" in src/demos/.`);
    let current = true;
    void load().then((module) => {
      if (current) setDemo(() => module.default);
    });
    return () => {
      current = false;
    };
  }, [demo]);

  useEffect(() => {
    if (Demo) document.body.dataset.demoReady = demo;
  }, [Demo, demo]);

  return Demo ? <Demo /> : null;
}
