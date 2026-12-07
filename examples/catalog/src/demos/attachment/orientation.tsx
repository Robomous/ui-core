import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@robomous/ui-core";
import { FileTextIcon, XIcon } from "@robomous/ui-core/icons";

/** `vertical` stacks the media above the content and floats `AttachmentActions` over its corner. */
export default function Orientation() {
  return (
    <div className="flex flex-wrap items-start gap-4">
      {(["horizontal", "vertical"] as const).map((orientation) => (
        <Attachment key={orientation} orientation={orientation}>
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>report.pdf</AttachmentTitle>
            <AttachmentDescription>2.4 MB</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction
              variant={orientation === "vertical" ? "secondary" : undefined}
              aria-label="Remove report.pdf"
            >
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      ))}
    </div>
  );
}
