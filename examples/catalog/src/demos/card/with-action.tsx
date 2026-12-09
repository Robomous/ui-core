import {
  Badge,
  Button,
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";
import { EllipsisIcon } from "@robomous/ui-core/icons";

/** `CardAction` parks a control in the header's second column, aligned to the title. */
export default function WithAction() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Card>
        <CardHeader>
          <CardTitle>Status badge</CardTitle>
          <CardDescription>The action is one badge.</CardDescription>
          <CardAction>
            <Badge variant="success">Active</Badge>
          </CardAction>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Menu trigger</CardTitle>
          <CardDescription>
            The action is one icon button, and it stays on the title's row however tall the
            description grows.
          </CardDescription>
          <CardAction>
            <Button variant="ghost" size="icon-sm" aria-label="Card actions">
              <EllipsisIcon />
            </Button>
          </CardAction>
        </CardHeader>
      </Card>
    </div>
  );
}
