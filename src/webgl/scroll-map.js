import { SceneScrollMap as StyleSceneScrollMap } from "@michelangelus-motion/shader/scroll-map.js";
import { SCENE_IDS, SCENE_TABLE, TRANSITION_EPSILON } from "./config.js";

export class SceneScrollMap extends StyleSceneScrollMap {
  constructor() {
    super({ ids: SCENE_IDS, table: SCENE_TABLE, epsilon: TRANSITION_EPSILON });
  }
}
