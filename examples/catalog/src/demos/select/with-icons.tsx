import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";
import { BellIcon, MailIcon, MessageSquareIcon } from "@robomous/ui-core/icons";

/** An icon inside a `SelectItem` is part of its text, so the closed trigger shows it too. */
export default function WithIcons() {
  return (
    <Select defaultValue="email">
      <SelectTrigger className="w-full max-w-xs" aria-label="Channel">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="email">
          <MailIcon />
          Email
        </SelectItem>
        <SelectItem value="message">
          <MessageSquareIcon />
          Message
        </SelectItem>
        <SelectItem value="push">
          <BellIcon />
          Notification
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
