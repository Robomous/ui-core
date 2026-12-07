import { Kbd, KbdGroup } from "@robomous/ui-core";

const chords = [
  ["⌘", "K"],
  ["⌘", "Shift", "P"],
  ["Ctrl", "Alt", "Delete"],
];

/** `KbdGroup` holds a chord: the keys read together as one shortcut, not a list of separate ones. */
export default function Chord() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {chords.map((keys) => (
        <KbdGroup key={keys.join("+")}>
          {keys.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </KbdGroup>
      ))}
    </div>
  );
}
