import { LoadingDots } from "@robomous/ui-core";

/** The dots are `currentColor`, so a text colour on the wrapper tints the label and the dots together. */
export default function Tones() {
  return (
    <div className="flex flex-col gap-3">
      <LoadingDots className="text-muted-foreground">Muted</LoadingDots>
      <LoadingDots className="text-foreground">Foreground</LoadingDots>
      <LoadingDots className="text-info">Info</LoadingDots>
      <LoadingDots className="text-warning">Warning</LoadingDots>
    </div>
  );
}
