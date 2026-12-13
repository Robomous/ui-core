import { Snippet } from "@robomous/ui-core";

const DEPLOY =
  "robomous deploy --project warehouse-north --env prod --flow pick-route-v3 --robots AMR-01,AMR-02,AMR-03,AMR-04,AMR-07,AMR-11 --zone B-14 --max-speed 1.4 --dry-run=false --confirm";

/** A long command is cut in the middle, so its start and its end both show; the button opens it in place. */
export default function TruncateMiddle() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Snippet overflow="truncate-middle" text={DEPLOY} copyLabel="Copy the deploy command" />
      <Snippet
        overflow="truncate-middle"
        variant="inverted"
        text={[
          "robomous flows pull pick-route-v3 --env staging --out ./flows/pick-route-v3.yaml",
          "robomous deploy --project warehouse-north --env prod --flow pick-route-v3 --confirm",
        ]}
        copyLabel="Copy the deploy sequence"
      />
      <Snippet overflow="truncate-middle" text="robomous login --org warehouse-north" />
    </div>
  );
}
