import { LoadingDots } from "@robomous/ui-core";

/** `size` is the dot diameter in px: smaller beside caption text, larger beside a heading. */
export default function Default() {
  return (
    <div className="flex flex-col gap-4">
      <LoadingDots size={3} className="text-[0.625rem]">
        Size 3
      </LoadingDots>
      <LoadingDots className="text-xs">Default (4)</LoadingDots>
      <LoadingDots size={6} className="text-base font-medium">
        Size 6
      </LoadingDots>
    </div>
  );
}
