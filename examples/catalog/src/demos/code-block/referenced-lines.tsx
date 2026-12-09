import { CodeBlock } from "@robomous/ui-core";

const code = `name: example
version: 1
options:
  verbose: true
  retries: 3
  timeout: 30
  description: An example configuration file`;

/** `referenceable` makes every line number a link; the line it targets lights up. */
export default function ReferencedLines() {
  return (
    <CodeBlock
      id="example-config"
      filename="config.yaml"
      language="yaml"
      code={code}
      referenceable
      className="w-full max-w-xl"
    />
  );
}
