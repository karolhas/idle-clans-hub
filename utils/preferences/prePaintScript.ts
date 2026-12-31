import { STORAGE_KEYS } from "./storageKeys";
import { DEFAULT_THEME, THEMES } from "./themes";

const BAR_COLORS = Object.fromEntries(
  THEMES.map(({ id, barColor }) => [id, barColor])
);

/**
 * Runs in <head>, before anything is painted, so that a saved theme or
 * character does not flash the default page first. The stores in lib/store
 * keep the same attributes up to date later.
 */
export const PRE_PAINT_SCRIPT = `(function(){
var root=document.documentElement,bars=${JSON.stringify(BAR_COLORS)},theme=${JSON.stringify(DEFAULT_THEME)};
try{
var saved=localStorage.getItem(${JSON.stringify(STORAGE_KEYS.theme)});
if(saved&&bars[saved]){theme=saved;root.setAttribute("data-theme",saved)}
if(localStorage.getItem(${JSON.stringify(STORAGE_KEYS.effects)})==="off")root.setAttribute("data-fx","off");
if(localStorage.getItem(${JSON.stringify(STORAGE_KEYS.rail)})==="true")root.setAttribute("data-rail","true");
var characters=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEYS.characters)})||"null");
if(characters&&characters.active)root.setAttribute("data-character","");
}catch(e){}
var meta=document.createElement("meta");meta.name="theme-color";meta.content=bars[theme];document.head.appendChild(meta);
})()`;
