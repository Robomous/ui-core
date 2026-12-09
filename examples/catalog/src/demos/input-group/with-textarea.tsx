import { useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@robomous/ui-core";

const LIMIT = 200;

/** `block-start` and `block-end` addons frame an `InputGroupTextarea`; the group grows with the text. */
export default function WithTextarea() {
  const [comment, setComment] = useState("");

  return (
    <InputGroup className="w-full max-w-md">
      <InputGroupAddon align="block-start">
        <InputGroupText>Comment</InputGroupText>
      </InputGroupAddon>
      <InputGroupTextarea
        value={comment}
        maxLength={LIMIT}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Write a comment."
        aria-label="Comment"
      />
      <InputGroupAddon align="block-end">
        <InputGroupText className="tabular-nums">
          {comment.length}/{LIMIT}
        </InputGroupText>
        <InputGroupButton
          variant="default"
          size="sm"
          className="ml-auto"
          disabled={comment.trim() === ""}
        >
          Post
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
