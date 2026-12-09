import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@robomous/ui-core";
import { XIcon } from "@robomous/ui-core/icons";

const images = [
  { name: "image-1.jpg", state: "done", note: "1.8 MB", src: "/assets/frames/floor.svg" },
  { name: "image-2.jpg", state: "uploading", note: "Uploading…", src: "/assets/frames/aisle.svg" },
] as const;

/** `variant="image"` fills the media slot with a thumbnail, dimmed while `uploading`; give the remove button `variant="secondary"`. */
export default function ImageMedia() {
  return (
    <div className="flex w-fit gap-3">
      {images.map(({ name, state, note, src }) => (
        <Attachment key={name} state={state} orientation="vertical" className="w-32">
          <AttachmentMedia variant="image">
            <img src={src} alt="" loading="lazy" />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{name}</AttachmentTitle>
            <AttachmentDescription>{note}</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction variant="secondary" aria-label={`Remove ${name}`}>
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      ))}
    </div>
  );
}
