import { LoadingDots } from "@robomous/ui-core";

/** The label names the work in flight; the dots only say it is still going. */
export default function WithText() {
  return (
    <div className="flex flex-col gap-3">
      <LoadingDots>Syncing changes</LoadingDots>
      <LoadingDots>Uploading 3 files</LoadingDots>
      <LoadingDots>Preparing your download</LoadingDots>
    </div>
  );
}
