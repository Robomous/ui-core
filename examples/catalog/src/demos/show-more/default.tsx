import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

/** `ShowMoreContent` stops at `collapsedHeight` and fades over its last lines; the trigger reveals the rest. */
export default function Default() {
  return (
    <ShowMore className="w-full max-w-md">
      <ShowMoreContent collapsedHeight="6rem" className="flex flex-col gap-2">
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
        <p>
          Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit
          anim id est laborum.
        </p>
      </ShowMoreContent>
      <ShowMoreTrigger />
    </ShowMore>
  );
}
