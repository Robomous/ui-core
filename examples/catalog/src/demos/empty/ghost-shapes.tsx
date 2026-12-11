import {
  Empty,
  EmptyDescription,
  EmptyGhost,
  EmptyHeader,
  EmptyTitle,
  type EmptyGhostShape,
} from "@robomous/ui-core";

const SHAPES: { shape: EmptyGhostShape; title: string; description: string }[] = [
  { shape: "cards", title: "No projects yet", description: "Projects show up here as cards." },
  { shape: "rows", title: "No robots match", description: "Matching robots are listed here." },
  { shape: "tiles", title: "No robots in zone C", description: "Its six docks are free." },
  { shape: "table", title: "No batches yet", description: "Inspection batches fill this table." },
];

/** One silhouette per layout: each draws the outline of the content it stands in for. */
export default function GhostShapes() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      {SHAPES.map(({ shape, title, description }) => (
        <Empty key={shape} className="gap-4 border px-4 py-5">
          <EmptyHeader>
            <EmptyTitle className="text-sm/5">{title}</EmptyTitle>
            <EmptyDescription>{description}</EmptyDescription>
          </EmptyHeader>
          <EmptyGhost shape={shape} />
        </Empty>
      ))}
    </div>
  );
}
