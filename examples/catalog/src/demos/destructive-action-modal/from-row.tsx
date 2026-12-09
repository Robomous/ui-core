import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

const initialKeys = ["production", "staging", "development"];

/** One modal serves every row: no `trigger`, `open` in state, and the phrase follows the chosen key. */
export default function FromRow() {
  const [keys, setKeys] = useState(initialKeys);
  const [target, setTarget] = useState(initialKeys[0]);
  const [open, setOpen] = useState(false);

  return (
    <>
      <ul className="w-full max-w-sm divide-y rounded-lg border">
        {keys.map((key) => (
          <li key={key} className="flex items-center justify-between gap-3 py-2 pr-2 pl-3">
            <span className="font-mono text-sm">{key}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setTarget(key);
                setOpen(true);
              }}
            >
              Revoke
            </Button>
          </li>
        ))}
        {keys.length === 0 && (
          <li className="flex items-center justify-between gap-3 py-2 pr-2 pl-3">
            <span className="text-muted-foreground">No active keys.</span>
            <Button variant="outline" size="sm" onClick={() => setKeys(initialKeys)}>
              Restore keys
            </Button>
          </li>
        )}
      </ul>
      <DestructiveActionModal
        open={open}
        onOpenChange={setOpen}
        title="Revoke API Key"
        description={
          <>
            Requests signed with <b>{target}</b> start failing at once.
          </>
        }
        irreversibleDescription={`Revoking ${target} cannot be undone.`}
        verificationPhrase={target}
        verificationLabel="key name"
        confirmLabel="Revoke API Key"
        onConfirm={() => {
          setKeys((current) => current.filter((key) => key !== target));
          setOpen(false);
        }}
      />
    </>
  );
}
