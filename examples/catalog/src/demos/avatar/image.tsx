import { Avatar, AvatarFallback, AvatarImage } from "@robomous/ui-core";

/** `AvatarImage` fills the circle and crops to cover it; the fallback stays underneath until the image has loaded. */
export default function ImageAvatar() {
  return (
    <Avatar size="lg">
      <AvatarImage src="/assets/people/lena-fischer.svg" alt="" />
      <AvatarFallback>AM</AvatarFallback>
    </Avatar>
  );
}
