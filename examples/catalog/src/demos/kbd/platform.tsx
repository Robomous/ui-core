import { Kbd, KbdGroup } from "@robomous/ui-core";
import { useEffect, useState } from "react";

/** Keycaps are text, so they can follow the platform: ⌘ on a Mac, Ctrl everywhere else. */
export default function Platform() {
  const [modifier, setModifier] = useState("Ctrl");

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setModifier("⌘");
  }, []);

  return (
    <KbdGroup>
      <Kbd>{modifier}</Kbd>
      <Kbd>S</Kbd>
    </KbdGroup>
  );
}
