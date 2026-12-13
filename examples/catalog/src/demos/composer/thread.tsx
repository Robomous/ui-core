import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldDescription,
  FieldLabel,
} from "@robomous/ui-core";

/** A thread of notes on an incident: each post appends a note and clears the composer. */
export default function Thread() {
  const [notes, setNotes] = useState<string[]>([
    "AMR-07 stopped in aisle A-14 at 03:12 with error E-LIDAR-04.",
  ]);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>INC-0931 · AMR-07 stopped in A-14</CardTitle>
        <CardDescription>north-warehouse · night restock · production</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ul className="flex flex-col gap-2 text-xs">
          {notes.map((note, index) => (
            <li key={index} className="rounded-md bg-muted px-3 py-2 whitespace-pre-wrap">
              {note}
            </li>
          ))}
        </ul>
        <Field>
          <FieldLabel htmlFor="composer-thread">Add a note</FieldLabel>
          <Composer
            maxLength={280}
            onSubmit={(text) => {
              if (text.trim() === "") return false;
              setNotes((previous) => [...previous, text]);
            }}
          >
            <ComposerTextarea id="composer-thread" aria-describedby="composer-thread-hint" />
            <ComposerFooter>
              <ComposerFormatting />
              <ComposerCount />
              <ComposerSubmit>Post note</ComposerSubmit>
            </ComposerFooter>
          </Composer>
          <FieldDescription id="composer-thread-hint">
            Notes are sent to #ops-north-warehouse.
          </FieldDescription>
        </Field>
      </CardContent>
    </Card>
  );
}
