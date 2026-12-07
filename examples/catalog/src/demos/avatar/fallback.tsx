import { Avatar, AvatarFallback, AvatarImage } from "@robomous/ui-core";
import { UserIcon } from "@robomous/ui-core/icons";

/** When the image fails, `AvatarFallback` takes over: initials, an icon, or a `?` placeholder. */
export default function Fallback() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="lg">
        <AvatarImage src="/avatars/missing.png" alt="" />
        <AvatarFallback>AM</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarImage src="/avatars/missing.png" alt="" />
        <AvatarFallback>
          <UserIcon className="size-4" />
        </AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>?</AvatarFallback>
      </Avatar>
    </div>
  );
}
