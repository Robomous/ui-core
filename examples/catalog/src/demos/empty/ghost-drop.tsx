import {
  Badge,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyDragItem,
  EmptyGhost,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Kbd,
  toast,
} from "@robomous/ui-core";
import { FolderPlusIcon, PlusIcon } from "@robomous/ui-core/icons";
import { useRef, useState } from "react";

const SAMPLE = "line-south.yaml";

/**
 * The silhouette takes a project's YAML: drop a file on it, drag the sample onto it, pick one with
 * "Import from YAML", or press N to start from scratch. A file that isn't YAML is refused.
 */
export default function GhostDrop() {
  const [project, setProject] = useState<string | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const create = (name = "untitled") => setProject(name.replace(/\.ya?ml$/i, ""));

  if (project)
    return (
      <div className="flex w-full max-w-md flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex h-19 min-w-0 flex-col justify-between rounded-lg border bg-card p-3">
            <span className="truncate font-mono text-xs font-medium">{project}</span>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs text-muted-foreground">Now · 0 flows</span>
              <Badge variant="quiet">Draft</Badge>
            </div>
          </div>
        </div>
        <Button
          variant="link"
          size="sm"
          className="self-start px-0"
          onClick={() => setProject(null)}
        >
          Back to the empty state
        </Button>
      </div>
    );

  return (
    <Empty className="w-full max-w-md gap-5 border px-4 py-6" shortcuts={{ n: () => create() }}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderPlusIcon />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          Drop a project&apos;s YAML on the outline below, or create one from scratch.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row flex-wrap justify-center">
        <Button size="sm" onClick={() => create()} aria-keyshortcuts="N">
          <PlusIcon data-icon="inline-start" />
          Create project
        </Button>
        <Button size="sm" variant="outline" onClick={() => picker.current?.click()}>
          Import from YAML
        </Button>
        <input
          ref={picker}
          type="file"
          accept=".yaml,.yml"
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) create(file.name);
            event.currentTarget.value = "";
          }}
        />
      </EmptyContent>
      <EmptyContent className="flex-row flex-wrap justify-center text-muted-foreground">
        <span>
          Press <Kbd>N</Kbd> to create, or drag the sample onto the outline:
        </span>
        <EmptyDragItem
          value={SAMPLE}
          aria-label={`Import ${SAMPLE}, a sample project`}
          onClick={() => create(SAMPLE)}
        >
          {SAMPLE}
        </EmptyDragItem>
      </EmptyContent>
      <EmptyGhost
        shape="cards"
        accept=".yaml,.yml"
        hint="Your project, here"
        onFileDrop={(files) => create(files[0]!.name)}
        onFileReject={(files) => toast.error(`${files[0]!.name} isn't a project YAML`)}
        onRecordDrop={(value) => create(value)}
      />
    </Empty>
  );
}
