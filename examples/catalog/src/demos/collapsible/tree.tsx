import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronRightIcon, FileIcon, FolderIcon } from "@robomous/ui-core/icons";

const folders = [
  { name: "Folder 1", files: ["File 1.txt", "File 2.txt"] },
  { name: "Folder 2", files: ["File 3.txt"] },
  { name: "Folder 3", files: ["File 4.txt"] },
];

/** One Collapsible per folder: each branch keeps its own open state, and `defaultOpen` starts one expanded. */
export default function Tree() {
  return (
    <div className="flex w-full max-w-xs flex-col">
      {folders.map((folder, index) => (
        <Collapsible key={folder.name} defaultOpen={index === 0}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="group/folder w-full justify-start">
              <ChevronRightIcon
                data-icon="inline-start"
                className="transition-transform group-aria-expanded/folder:rotate-90"
              />
              <FolderIcon data-icon="inline-start" />
              {folder.name}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="ml-3 flex flex-col border-l pl-2">
              {folder.files.map((file) => (
                <li key={file} className="flex items-center gap-2 px-2 py-1 text-muted-foreground">
                  <FileIcon className="size-3.5" />
                  {file}
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  );
}
