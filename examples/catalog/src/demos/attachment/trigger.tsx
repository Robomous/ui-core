import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
  cn,
} from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const FILES = [
  { id: "1", title: "report.pdf", size: "2.4 MB" },
  { id: "2", title: "notes.pdf", size: "1.1 MB" },
];

/** `AttachmentTrigger` covers the whole card and renders `type="button"`, so the card is the hit target. */
export default function Trigger() {
  const [selected, setSelected] = useState(FILES[0].id);

  return (
    <div className="grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
      {FILES.map((file) => (
        <Attachment
          key={file.id}
          className={cn("w-full", selected === file.id && "border-primary ring-1 ring-primary")}
        >
          <AttachmentTrigger
            aria-pressed={selected === file.id}
            onClick={() => setSelected(file.id)}
          >
            <span className="sr-only">Select {file.title}</span>
          </AttachmentTrigger>
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{file.title}</AttachmentTitle>
            <AttachmentDescription>{file.size}</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ))}
    </div>
  );
}
