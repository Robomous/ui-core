import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";

const files = ["report.pdf", "notes.pdf", "invoice.pdf", "summary.pdf", "contract.pdf"];

/** `AttachmentGroup` lays a batch out as one scrolling, snapping row, with a fade at the edge that still has more. */
export default function Group() {
  return (
    <AttachmentGroup aria-label="Files to upload" className="w-full max-w-md">
      {files.map((name) => (
        <Attachment key={name}>
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{name}</AttachmentTitle>
            <AttachmentDescription>2.4 MB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ))}
    </AttachmentGroup>
  );
}
