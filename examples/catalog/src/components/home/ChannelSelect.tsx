// The hero panel's Select, closed, as one React tree: Astro renders each component it places as
// its own root, so a compound (Select and its trigger) has to be composed here to share its
// context. Rendered statically, inside a picture. The value holds both labels the scene shows:
// "Beta" before Maya picks, "Stable" after (home.css swaps them; at rest it reads "Stable").
import { Select, SelectTrigger, SelectValue } from "@robomous/ui-core";

export default function ChannelSelect() {
  return (
    <Select defaultValue="stable">
      <SelectTrigger className="w-full">
        <SelectValue>
          <span className="grid justify-items-start">
            <span className="home-h-beta [grid-area:1/1]">Beta</span>
            <span className="home-h-stable [grid-area:1/1]">Stable</span>
          </span>
        </SelectValue>
      </SelectTrigger>
    </Select>
  );
}
