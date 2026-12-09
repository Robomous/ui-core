import {
  Field,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@robomous/ui-core";
import { EyeIcon, EyeOffIcon, KeyRoundIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** A secret stays masked until asked: the toggle swaps the input's `type` and says what it will do next. */
export default function Reveal() {
  const [visible, setVisible] = useState(false);

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="ig-secret">Secret key</FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <KeyRoundIcon />
        </InputGroupAddon>
        <InputGroupInput
          id="ig-secret"
          type={visible ? "text" : "password"}
          defaultValue="secret-9f2c41d7"
          autoComplete="off"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={visible ? "Hide secret key" : "Show secret key"}
            onClick={() => setVisible((v) => !v)}
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
