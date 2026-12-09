import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { FolderIcon, UploadIcon } from "@robomous/ui-core/icons";

/** Two ways in: the primary action first, a quieter alternative beside it. */
export default function Actions() {
  return (
    <Empty className="w-full max-w-md border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderIcon />
        </EmptyMedia>
        <EmptyTitle>No files yet</EmptyTitle>
        <EmptyDescription>Upload a file, or import one from another source.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center">
        <Button>
          <UploadIcon data-icon="inline-start" />
          Upload
        </Button>
        <Button variant="outline">Import</Button>
      </EmptyContent>
    </Empty>
  );
}
