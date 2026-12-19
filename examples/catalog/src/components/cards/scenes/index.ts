/*
 * Every component's card scene, by slug, from the group files.
 */
import type { Scene } from "../kit";
import { scenes as actions } from "./actions";
import { scenes as data } from "./data";
import { scenes as feedback } from "./feedback";
import { scenes as formsA } from "./forms-a";
import { scenes as formsB } from "./forms-b";
import { scenes as layout } from "./layout";
import { scenes as navigation } from "./navigation";
import { scenes as overlays } from "./overlays";

export const SCENES: Record<string, Scene> = {
  ...actions,
  ...formsA,
  ...formsB,
  ...navigation,
  ...feedback,
  ...overlays,
  ...data,
  ...layout,
};
