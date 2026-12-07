import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@robomous/ui-core";
import { DownloadIcon, FileTextIcon, Trash2Icon } from "@robomous/ui-core/icons";

/** `AttachmentActions` holds the card's own controls, lifted above the trigger layer so each stays its own hit target. */
export default function Actions() {
  return (
    <Attachment className="w-full max-w-sm">
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>report.pdf</AttachmentTitle>
        <AttachmentDescription>2.4 MB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label="Download report.pdf">
          <DownloadIcon />
        </AttachmentAction>
        <AttachmentAction aria-label="Delete report.pdf">
          <Trash2Icon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  );
}
