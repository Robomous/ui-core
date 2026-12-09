import { Snippet } from "@robomous/ui-core";

/** An array is a short block of commands that belong together: one prompt per line, copied joined by newlines. */
export default function MultiLine() {
  return <Snippet className="w-full max-w-md" text={["npm install", "npm run build"]} />;
}
