import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

/** The region stops at `collapsedHeight` and fades; the trigger on its hairline reveals the rest. */
export default function Overview() {
  return (
    <ShowMore className="w-full max-w-md">
      <ShowMoreContent collapsedHeight="4.5rem" className="flex flex-col gap-2">
        <p>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt
          ut labore et dolore magna aliqua.
        </p>
        <p>
          Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
          commodo consequat.
        </p>
        <p>
          Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat
          nulla pariatur.
        </p>
      </ShowMoreContent>
      <ShowMoreTrigger />
    </ShowMore>
  );
}
