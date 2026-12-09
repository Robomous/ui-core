import {
  Field,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@robomous/ui-core";
import { CheckIcon, CopyIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const link = "https://example.com/share/4821";

/** A read-only value with its action attached: the button flips to a check once the text is copied. */
export default function Copy() {
  const [copied, setCopied] = useState(false);

  return (
    <Field className="w-full max-w-md">
      <FieldLabel htmlFor="ig-link">Share link</FieldLabel>
      <InputGroup>
        <InputGroupInput id="ig-link" readOnly value={link} />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={copied ? "Copied" : "Copy link"}
            onClick={async () => {
              await navigator.clipboard.writeText(link);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
