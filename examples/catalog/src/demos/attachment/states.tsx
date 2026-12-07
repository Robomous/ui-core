import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  Spinner,
} from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";

const states = [
  { state: "idle", title: "Drop a file", note: undefined },
  { state: "uploading", title: "report.pdf", note: "Uploading…" },
  { state: "processing", title: "report.pdf", note: "Processing" },
  { state: "error", title: "report.pdf", note: "Upload failed" },
  { state: "done", title: "report.pdf", note: "2.4 MB" },
] as const;

/** Every part styles off `state`: `idle`, `uploading`, `processing`, `error` and `done`. */
export default function States() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      {states.map(({ state, title, note }) => (
        <Attachment key={state} state={state} className="w-full">
          <AttachmentMedia>
            {state === "uploading" ? <Spinner /> : <FileTextIcon />}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{title}</AttachmentTitle>
            {note ? <AttachmentDescription>{note}</AttachmentDescription> : null}
          </AttachmentContent>
        </Attachment>
      ))}
    </div>
  );
}
