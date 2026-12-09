import { DropdownMenuRadioGroup, DropdownMenuRadioItem, SplitButton } from "@robomous/ui-core";
import { DownloadIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const formats = ["CSV", "JSON", "PDF"] as const;

/** The menu picks a format and the primary button remembers it, so the next export is one click. */
export default function LastUsed() {
  const [format, setFormat] = useState<(typeof formats)[number]>("CSV");

  return (
    <SplitButton
      variant="outline"
      icon={<DownloadIcon data-icon="inline-start" />}
      label={`Export ${format}`}
      menuLabel="Choose export format"
    >
      <DropdownMenuRadioGroup
        value={format}
        onValueChange={(value) => setFormat(value as (typeof formats)[number])}
      >
        {formats.map((name) => (
          <DropdownMenuRadioItem key={name} value={name}>
            {name}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </SplitButton>
  );
}
