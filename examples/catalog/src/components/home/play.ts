/*
 * When the home moves. The hero plays once on load (`data-play`, home.css). The six cells play no
 * canned scene: the reader drives them (drive.ts). Under reduced motion the hero is not played (it
 * shows its end state); the cells still change state, without movement (scenes.css).
 */

import { startCells } from "./drive";

const reduce = matchMedia("(prefers-reduced-motion: reduce)");

function play(el: HTMLElement) {
  el.removeAttribute("data-play");
  void el.offsetWidth;
  el.setAttribute("data-play", "");
}

export function start() {
  const hero = document.querySelector<HTMLElement>("[data-home-hero]");
  startCells();
  const restart = () => {
    hero?.removeAttribute("data-play");
    if (hero && !reduce.matches) play(hero);
  };
  reduce.addEventListener("change", restart);
  restart();
}
