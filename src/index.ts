/**
 * `@robomous/ui-core` — the Robomous design system, built on top of shadcn/ui.
 *
 * Sixty React components this package owns outright, over Radix, Base UI, cmdk,
 * vaul, sonner, UI SDK and TanStack Table behaviour, and the one stylesheet they resolve through.
 * A consumer imports exactly:
 *
 * ```ts
 * import "@robomous/ui-core/styles.css";   // once, in the app's entry
 * import { Button, Card } from "@robomous/ui-core";
 * ```
 *
 * The public surface is listed explicitly rather than `export *`, so what this
 * package promises can be read off this one file. Status colour is a semantic
 * utility (`bg-success`, `text-warning`, `border-info`), not an export.
 */

// `cn`, taught the role radii (src/lib/utils.ts), so a caller merging class strings gets the
// same answer a component does.
export { cn } from "./lib/utils.js";

// The components — Radix, Base UI, cmdk, vaul and UI SDK behaviour, iconed with lucide.
export { Button, buttonVariants } from "./components/button.js";
export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
} from "./components/button-group.js";
export { SplitButton } from "./components/split-button.js";
export { Toggle, toggleVariants } from "./components/toggle.js";
export { ToggleGroup, ToggleGroupItem } from "./components/toggle-group.js";
export {
  Calendar,
  type CalendarMarker,
  type CalendarProps,
  type CalendarRange,
  type CalendarRangeProps,
  type CalendarSingleProps,
} from "./components/calendar.js";
export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./components/card.js";
export {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "./components/item.js";
export {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyDragItem,
  EmptyGhost,
  EmptyGhostSlot,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  type EmptyGhostShape,
  type EmptyShortcuts,
} from "./components/empty.js";
export {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "./components/attachment.js";
export { Input } from "./components/input.js";
export { SearchInput } from "./components/search-input.js";
export { Textarea } from "./components/textarea.js";
export { Label } from "./components/label.js";
export { RadioGroup, RadioGroupItem } from "./components/radio-group.js";
export { Checkbox } from "./components/checkbox.js";
export { Switch } from "./components/switch.js";
export { Slider } from "./components/slider.js";
export {
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "./components/number-stepper.js";
export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "./components/field.js";
export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupCopyButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "./components/input-group.js";
export {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
  type ComposerFormat,
} from "./components/composer.js";
export {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValue,
  ComboboxVirtualList,
  useComboboxAnchor,
} from "./components/combobox.js";
export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandHighlight,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  CommandSeparator,
  CommandShortcut,
  commandLoadingVariants,
} from "./components/command.js";
export {
  FilterBar,
  useFilterBarParams,
  type FilterBarDatePreset,
  type FilterBarDateRangeFilter,
  type FilterBarFilter,
  type FilterBarNumberPreset,
  type FilterBarNumberRangeFilter,
  type FilterBarOption,
  type FilterBarOptionsFilter,
} from "./components/filter-bar.js";
export {
  readFilterBarParams,
  resolveFilterBarDateRange,
  writeFilterBarParams,
  type FilterBarDateRange,
  type FilterBarNumberRange,
  type FilterBarParam,
  type FilterBarValue,
  type FilterBarValues,
} from "./lib/filter-bar-url.js";
// Deprecated in 0.7 for FilterBar, removed in 0.8 (MIGRATION-0.7.md).
export {
  FilterParamsBar,
  useFilterParams,
  type FilterDefinition,
  type FilterOption,
  type FilterValues,
} from "./components/filter-params.js";
export { readFilterParams, writeFilterParams } from "./lib/filter-params-url.js";
export {
  SortableList,
  SortableListHandle,
  SortableListItem,
  SortableListRemove,
  type SortableListAnnouncement,
  type SortableListChangeDetails,
  type SortableListChangeReason,
} from "./components/sortable-list.js";
export { Badge, badgeVariants } from "./components/badge.js";
export {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "./components/avatar.js";
export { Kbd, KbdGroup } from "./components/kbd.js";
export { Spinner } from "./components/spinner.js";
export { LoadingDots } from "./components/loading-dots.js";
export { ErrorMessage, errorMessageVariants } from "./components/error.js";
export { Snippet, snippetVariants } from "./components/snippet.js";
export { CodeBlock, type CodeBlockVariant } from "./components/code-block.js";
export { ShowMore, ShowMoreContent, ShowMoreTrigger } from "./components/show-more.js";
export { Alert, AlertAction, AlertDescription, AlertTitle } from "./components/alert.js";
export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "./components/dialog.js";
export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./components/sheet.js";
export {
  Drawer,
  DrawerClose,
  DrawerContent,
  drawerContentVariants,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerSheetBody,
  DrawerSheetSection,
  DrawerSizeControl,
  DrawerTitle,
  DrawerTrigger,
} from "./components/drawer.js";
export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./components/popover.js";
export { HoverCard, HoverCardContent, HoverCardTrigger } from "./components/hover-card.js";
export { DestructiveActionModal } from "./components/destructive-action-modal.js";
export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./components/context-menu.js";
export {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./components/accordion.js";
export { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./components/collapsible.js";
export { Tabs, TabsContent, TabsList, tabsListVariants, TabsTrigger } from "./components/tabs.js";
export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./components/breadcrumb.js";
export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./components/pagination.js";
export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./components/select.js";
export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./components/dropdown-menu.js";
export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./components/tooltip.js";
export { Progress, type ProgressAnnouncement, type ProgressType } from "./components/progress.js";
export { Separator } from "./components/separator.js";
export {
  ResizeHandle,
  type ResizeHandleChangeDetails,
  type ResizeHandleChangeReason,
} from "./components/resize-handle.js";
export { ScrollArea, ScrollBar } from "./components/scroll-area.js";
export { Skeleton } from "./components/skeleton.js";
export { Toaster } from "./components/toast.js";
export { toast } from "sonner";
// DataTable, on TanStack Table v9. Its column helper and the types a column definition needs are
// bound to the features DataTable registers, so a consumer writes columns without importing
// TanStack. TanStack Table is a dependency, and a bundle that imports no DataTable part carries
// none of it (`sideEffects`, held by `tests/package/consumer.test.ts`).
export {
  DataTable,
  DataTableColumnHeader,
  DataTableContent,
  DataTableFilter,
  DataTableFrame,
  DataTableFrameHeader,
  DataTableFrameTitle,
  DataTablePagination,
  DataTableSelectionCount,
  DataTableToolbar,
  DataTableViewOptions,
  createDataTableColumnHelper,
  useDataTable,
  type DataTableColumn,
  type DataTableColumnDef,
  type DataTableColumnFiltersState,
  type DataTableColumnMeta,
  type DataTableFeatures,
  type DataTableInstance,
  type DataTablePaginationState,
  type DataTableRow,
  type DataTableRowSelectionState,
  type DataTableSortingState,
  type DataTableVisibilityState,
} from "./components/data-table.js";
export {
  Sidebar,
  SidebarBrand,
  SidebarBrandTrigger,
  SidebarContent,
  SidebarEdgeTrigger,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "./components/sidebar.js";

// The hooks the components are built on, for a shell that needs the same answer.
export { useIsMobile } from "./hooks/use-mobile.js";
