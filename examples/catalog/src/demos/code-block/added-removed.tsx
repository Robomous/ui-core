import { CodeBlock } from "@robomous/ui-core";

const code = `export default {
  name: "Example",
  size: 10,
  size: 20,
  enabled: true,
};`;

/** `addedLines` and `removedLines` mark a change; the copy drops the removed lines so a paste runs. */
export default function AddedRemoved() {
  return (
    <CodeBlock
      filename="config.ts"
      language="ts"
      code={code}
      removedLines={[3]}
      addedLines={[4]}
      className="w-full max-w-xl"
    />
  );
}
