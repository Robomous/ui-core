import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import {
  ChevronDownIcon,
  CopyIcon,
  FileCode2Icon,
  RocketIcon,
  ScanSearchIcon,
} from "@robomous/ui-core/icons";

/**
 * A count at the end of a menu item. The highlighted item repaints its descendants with
 * `accent-foreground`; the badge already wears the item's ink, so it stays readable.
 */
export default function InMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          Flow actions
          <Badge variant="count">4</Badge>
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <CopyIcon />
            Duplicate flow
          </DropdownMenuItem>
          <DropdownMenuItem>
            <ScanSearchIcon />
            Simulate
            <Badge variant="count" className="ml-auto">
              New
            </Badge>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <FileCode2Icon />
            Export as YAML
            <Badge variant="count" className="ml-auto">
              2
            </Badge>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <RocketIcon />
            Deploy
            <Badge variant="count" className="ml-auto">
              3
            </Badge>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
