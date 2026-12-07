import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@robomous/ui-core";

const initials = ["AM", "SR", "JL"];

/** `AvatarGroupCount` reads the group's size, so the overflow count lines up with the avatars at every size. */
export default function Group() {
  return (
    <div className="flex flex-col items-start gap-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <AvatarGroup key={size}>
          {initials.map((value) => (
            <Avatar key={value} size={size}>
              <AvatarFallback>{value}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount>+4</AvatarGroupCount>
        </AvatarGroup>
      ))}
    </div>
  );
}
