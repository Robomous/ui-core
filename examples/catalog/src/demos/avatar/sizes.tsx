import { Avatar, AvatarFallback } from "@robomous/ui-core";

/** `sm`, `default` and `lg`, carried as `data-size` so anything nested reads the same scale. */
export default function Sizes() {
  return (
    <div className="flex items-center gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Avatar key={size} size={size}>
          <AvatarFallback>AM</AvatarFallback>
        </Avatar>
      ))}
    </div>
  );
}
