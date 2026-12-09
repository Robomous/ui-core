import { SearchInput } from "@robomous/ui-core";
import { SparklesIcon } from "@robomous/ui-core/icons";

/** `icon` replaces the magnifier, for a search that works differently from a keyword box. */
export default function CustomIcon() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput
        icon={<SparklesIcon aria-hidden />}
        aria-label="Ask a question"
        placeholder="Ask a question…"
      />
    </div>
  );
}
