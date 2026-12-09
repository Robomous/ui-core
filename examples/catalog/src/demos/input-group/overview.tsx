import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@robomous/ui-core";
import { ArrowUpIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** The textarea fills the group, a `block-start` addon labels it, and a `block-end` addon holds the action. */
export default function Overview() {
  const [message, setMessage] = useState("");

  return (
    <InputGroup className="w-full max-w-lg">
      <InputGroupAddon align="block-start">
        <InputGroupText>Message</InputGroupText>
      </InputGroupAddon>
      <InputGroupTextarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Write a message."
        aria-label="Message"
      />
      <InputGroupAddon align="block-end">
        <InputGroupButton
          variant="default"
          size="icon-xs"
          className="ml-auto rounded-full"
          aria-label="Send"
          disabled={message.trim() === ""}
        >
          <ArrowUpIcon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
