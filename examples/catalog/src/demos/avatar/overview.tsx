import { Avatar, AvatarFallback } from "@robomous/ui-core";

/** An `Avatar` with its `AvatarFallback`: initials stand in until, or unless, an image loads. */
export default function Overview() {
  return (
    <div className="flex items-center gap-3">
      <Avatar>
        <AvatarFallback>AM</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>SR</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>JL</AvatarFallback>
      </Avatar>
    </div>
  );
}
