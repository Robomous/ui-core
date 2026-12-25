import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@robomous/ui-core";
import { MenuIcon } from "@robomous/ui-core/icons";

import DocsSidebar from "@/components/DocsSidebar";
import type { Nav } from "@/lib/nav";

/**
 * Under the md breakpoint the sidebar's rail lives in a Sheet behind the bar's menu button. The
 * sheet itself does not scroll: the rail does, in its own region under the close button, so the
 * button stays put. It opens on where the reader is (the current page centred in the rail, or the
 * shut fold that holds it) with focus on the close button, which is always in view; closing gives
 * focus back to the menu button, whose `aria-expanded` the trigger keeps in step.
 */
export default function MobileNav({ nav, current }: { nav: Nav; current: string }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="Open navigation">
          <MenuIcon />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-72 gap-0 overflow-hidden pt-12"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          const content = event.currentTarget as HTMLElement;
          content.querySelector<HTMLElement>("[data-slot=sheet-close]")?.focus();
          requestAnimationFrame(() => {
            const scroller = content.querySelector<HTMLElement>("[data-rail-scroll]");
            const page = content.querySelector<HTMLElement>("[aria-current=page]");
            // A shut fold hides the row: centre the outermost shut fold that holds it instead.
            const target = page?.closest("[inert]")
              ? [...content.querySelectorAll<HTMLElement>("[data-rail-here]")]
                  .map((dot) => dot.closest("button"))
                  .find((button) => button && !button.closest("[inert]"))
              : page;
            if (!scroller || !target) return;
            const box = scroller.getBoundingClientRect();
            const row = target.getBoundingClientRect();
            scroller.scrollTop += row.top - box.top - (box.height - row.height) / 2;
          });
        }}
      >
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation</SheetTitle>
          <SheetDescription>Sections and components of the documentation.</SheetDescription>
        </SheetHeader>
        <div data-rail-scroll="" className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <DocsSidebar nav={nav} current={current} ids="d-" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
