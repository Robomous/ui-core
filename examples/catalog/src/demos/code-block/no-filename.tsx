import { CodeBlock } from "@robomous/ui-core";

const config = `{
  "name": "example",
  "version": 1
}`;

const output = `Item 1  done
Item 2  pending
Item 3  failed`;

/** Without `filename` the header goes and the copy button floats in the corner; `showLineNumbers={false}` and `highlight={false}` suit plain output. */
export default function NoFilename() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <CodeBlock language="json" code={config} />
      <CodeBlock code={output} highlight={false} showLineNumbers={false} />
    </div>
  );
}
