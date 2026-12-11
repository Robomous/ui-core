import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const LIMIT = 120;
const TEXT =
  "Front sensor to be checked before the night shift; the robot stays out of service until then and the wave is reassigned.";

const STATES = [
  { id: "composer-count-room", label: "Plenty of room", length: 40 },
  { id: "composer-count-near", label: "The last stretch", length: 108 },
  { id: "composer-count-limit", label: "At the limit", length: LIMIT },
];

/** The ring and the figure are always there; warning in the last stretch, destructive at the limit. */
export default function Count() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      {STATES.map(({ id, label, length }) => (
        <Field key={id}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Composer maxLength={LIMIT} defaultValue={TEXT.padEnd(LIMIT, ".").slice(0, length)}>
            <ComposerTextarea id={id} />
            <ComposerFooter>
              <ComposerCount />
              <ComposerSubmit>Send</ComposerSubmit>
            </ComposerFooter>
          </Composer>
        </Field>
      ))}
    </div>
  );
}
