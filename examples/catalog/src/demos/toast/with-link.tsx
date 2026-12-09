import { Button, toast } from "@robomous/ui-core";

/** The message can be JSX: a link to the thing the toast is about. */
export default function WithLink() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast(
          <span>
            File uploaded.{" "}
            <a href="#" className="font-medium underline underline-offset-3">
              Open file
            </a>
          </span>,
        )
      }
    >
      Upload
    </Button>
  );
}
