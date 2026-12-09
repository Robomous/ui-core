import { Snippet } from "@robomous/ui-core";

/** `prompt={false}` for what is not a shell command: a URL, an identifier, a token. */
export default function NoPrompt() {
  return <Snippet className="w-full max-w-md" prompt={false} text="https://example.com/api/v1" />;
}
