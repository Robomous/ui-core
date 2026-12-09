import { Kbd, KbdGroup, SearchInput } from "@robomous/ui-core";

/** Press ⌘K (Ctrl+K elsewhere) anywhere on the page to focus the field; the keys show while it is empty. */
export default function Shortcut() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <SearchInput shortcut aria-label="Search" placeholder="Search…" />
      <p className="flex items-center gap-1.5 text-muted-foreground">
        Press{" "}
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>{" "}
        from anywhere on the page.
      </p>
    </div>
  );
}
