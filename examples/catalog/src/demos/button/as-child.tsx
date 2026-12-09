import { Button } from "@robomous/ui-core";
import { ExternalLinkIcon } from "@robomous/ui-core/icons";

/** `asChild` hands the classes to the link, so it looks like a button and stays a link. */
export default function AsChild() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild>
        <a href="#settings">Go to settings</a>
      </Button>
      <Button asChild variant="outline">
        <a href="https://example.com" target="_blank" rel="noreferrer">
          Documentation
          <ExternalLinkIcon data-icon="inline-end" />
        </a>
      </Button>
    </div>
  );
}
