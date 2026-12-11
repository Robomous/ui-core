import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

const paragraphs = [
  "At 09:42 AMR-07 stopped in aisle B-14 while carrying wave 318, forty-two order lines bound for packing station 3. It reported a persistent obstacle and refused the alternative route the planner proposed.",
  "The aisle cameras show a pallet of shrink-wrapped stock fouling the lane by 40 cm. AMR-02 and AMR-11 queued behind it for six minutes, which delayed three waves and left station 3 without work between 09:44 and 09:51.",
  "The retry threshold for a blocked lane (3) ran out before the aisle cleared, and the safety interlock needs a manual restart. Nothing in the planner could have cleared it from the console.",
  "An operator removed the pallet at 09:46, but the robot did not resume: the interlock held it until a remote restart from the console at 09:51. AMR-07 finished the wave at 09:58.",
  "Raising the retry threshold to 5 in pick-route-v3 would have covered this case. Letting the robot resume on its own once the lidar confirms the aisle has been clear for ten seconds would cover the next one.",
  "Neither change touches the safety interlock itself. Both ship behind a flag in staging first, and both are measured against the last thirty days of blocked-lane events before they reach a warehouse.",
  "Three earlier incidents share the same shape: a short obstruction, a retry budget spent in under a minute, and a restart that only a person at the console could issue. They are linked from the incident record.",
  "Until the change ships, the night shift has a one-line runbook: clear the lane, confirm on the camera, restart from the console.",
];

/**
 * While the rest is shown, the control sticks to the bottom of the viewport, so it is in reach from
 * anywhere in a long text. Closing scrolls the page with the collapse, so the control stays under
 * the pointer instead of the page jumping.
 */
export default function Anchored() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <ShowMore>
        <ShowMoreContent className="flex flex-col gap-3 text-sm/6">
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p>
            <a href="#incident-record" className="underline underline-offset-3">
              Read the incident record
            </a>
          </p>
        </ShowMoreContent>
        <ShowMoreTrigger />
      </ShowMore>
      <p className="rounded-lg border p-3 text-sm text-muted-foreground">
        What follows the text moves with it, never in a single jump.
      </p>
    </div>
  );
}
