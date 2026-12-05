import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Kbd,
  KbdGroup,
} from "@robomous/ui-core";

const shortcuts: [string, string[]][] = [
  ["Approve and next frame", ["⌘", "Enter"]],
  ["Flag as damaged-box", ["⌘", "D"]],
  ["Undo last box", ["⌘", "Z"]],
  ["Redo", ["⌘", "Shift", "Z"]],
  ["Toggle labels", ["Ctrl", "Shift", "L"]],
];

/** KbdGroup holds a chord: the keys read together as one shortcut, not a list of separate ones. */
export default function Chord() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>Review shortcuts</CardTitle>
        <CardDescription>Work through batch 41 without leaving the keyboard.</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-3 text-xs">
          {/* A dl allows one div around each term and its description, no deeper,
              so the rule between rows is the div's border, not a Separator. */}
          {shortcuts.map(([action, keys], index) => (
            <div
              key={action}
              className={`flex items-center justify-between gap-4 ${index > 0 ? "border-t pt-3" : ""}`}
            >
              <dt>{action}</dt>
              <dd>
                <KbdGroup>
                  {keys.map((key) => (
                    <Kbd key={key}>{key}</Kbd>
                  ))}
                </KbdGroup>
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
