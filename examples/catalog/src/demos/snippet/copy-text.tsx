import { Snippet } from "@robomous/ui-core";

/** `copyText` puts something other than the visible text on the clipboard. */
export default function CopyText() {
  return (
    <Snippet
      className="w-full max-w-md"
      text="npm run build"
      copyText="npm run build --silent --production"
    />
  );
}
