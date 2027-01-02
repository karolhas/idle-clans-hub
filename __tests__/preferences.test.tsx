/** @jest-environment jsdom */
import { readFileSync } from "fs";
import { join } from "path";
import { act, render } from "@testing-library/react";
import PageTransition from "@/components/shell/PageTransition";
import {
  chooseCharacter,
  forgetCharacter,
  getActiveCharacter,
  saveCharacter,
  updateCharacterClan,
} from "@/lib/store/characters";
import { effectsStore, themeStore } from "@/lib/store/preferences";
import { parseCharacters } from "@/utils/player/characters";
import { PRE_PAINT_SCRIPT } from "@/utils/preferences/prePaintScript";
import { STORAGE_KEYS } from "@/utils/preferences/storageKeys";
import { DEFAULT_THEME, THEMES } from "@/utils/preferences/themes";

let pathname = "/";
jest.mock("next/navigation", () => ({ usePathname: () => pathname }));

const root = document.documentElement;
const savedCharacters = () =>
  JSON.parse(localStorage.getItem(STORAGE_KEYS.characters) ?? "null");

beforeEach(() => {
  localStorage.clear();
  [...root.attributes].forEach(({ name }) => root.removeAttribute(name));
  document.head.innerHTML = "";
});

describe("characters", () => {
  it("makes the added character the active one", () => {
    saveCharacter({ name: "HSK", clan: "Ateria" });
    saveCharacter({ name: "Hahns" });
    expect(getActiveCharacter()).toBe("Hahns");
    expect(root.hasAttribute("data-character")).toBe(true);

    chooseCharacter("HSK");
    expect(savedCharacters().active).toBe("HSK");
  });

  it("does not add the same name twice", () => {
    saveCharacter({ name: "hsk" });
    saveCharacter({ name: "HSK" });
    expect(savedCharacters().list).toEqual([{ name: "HSK" }]);
  });

  it("goes to the next character when the active one is removed", () => {
    saveCharacter({ name: "HSK" });
    saveCharacter({ name: "Hahns" });
    forgetCharacter("Hahns");
    expect(getActiveCharacter()).toBe("HSK");

    forgetCharacter("HSK");
    expect(getActiveCharacter()).toBeNull();
    expect(root.hasAttribute("data-character")).toBe(false);
  });

  it("updates only the clan of a saved character", () => {
    saveCharacter({ name: "HSK" });
    updateCharacterClan("HSK", "Ateria");
    updateCharacterClan("Stranger", "BDP");
    expect(savedCharacters().list).toEqual([{ name: "HSK", clan: "Ateria" }]);
  });

  it("ignores damaged data", () => {
    expect(parseCharacters("null").list).toEqual([]);
    expect(
      parseCharacters('{"list":[{"name":"HSK"},{"clan":"x"},7],"active":"Gone"}')
    ).toEqual({ list: [{ name: "HSK" }], active: "HSK" });
    localStorage.setItem(STORAGE_KEYS.characters, "{broken");
    expect(getActiveCharacter()).toBeNull();
  });
});

describe("themes", () => {
  it("has colours for each theme", () => {
    const tokens = readFileSync(join(process.cwd(), "app/styles/tokens.css"), "utf8");
    THEMES.filter(({ id }) => id !== DEFAULT_THEME).forEach(({ id }) => {
      expect(tokens).toContain(`[data-theme="${id}"]`);
    });
  });

  it("changes the page and the browser bar", () => {
    document.head.innerHTML = '<meta name="theme-color" content="#000">';
    themeStore.set("godlike");
    expect(root.getAttribute("data-theme")).toBe("godlike");
    expect(
      document.querySelector('meta[name="theme-color"]')?.getAttribute("content")
    ).toBe(THEMES.find(({ id }) => id === "godlike")?.barColor);
  });

  it("falls back to the default when the saved theme is unknown", () => {
    localStorage.setItem(STORAGE_KEYS.theme, "pink");
    expect(themeStore.get()).toBe(DEFAULT_THEME);
  });

  it("restores the choices before the page is painted", () => {
    localStorage.setItem(STORAGE_KEYS.theme, "platinum");
    localStorage.setItem(STORAGE_KEYS.effects, "off");
    localStorage.setItem(STORAGE_KEYS.characters, '{"list":[],"active":"HSK"}');
    window.eval(PRE_PAINT_SCRIPT);
    expect(root.getAttribute("data-theme")).toBe("platinum");
    expect(root.getAttribute("data-fx")).toBe("off");
    expect(root.hasAttribute("data-character")).toBe(true);
  });
});

describe("page transition", () => {
  const animate = jest.fn();

  beforeEach(() => {
    animate.mockClear();
    HTMLElement.prototype.animate = animate;
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    pathname = "/";
  });

  const visit = (paths: string[]) => {
    const page = () => (
      <PageTransition>
        <h1>{pathname}</h1>
        <p>Words</p>
      </PageTransition>
    );
    const { rerender } = render(page());
    paths.forEach((path) => {
      pathname = path;
      rerender(page());
    });
  };

  it("plays when the page changes, not on the first one", () => {
    visit([]);
    expect(animate).not.toHaveBeenCalled();
    visit(["/rankings", "/rankings", "/news"]);
    const parts = 2;
    expect(animate).toHaveBeenCalledTimes(2 * parts);
  });

  it("brings in the parts of a page one after another", () => {
    visit(["/rankings"]);
    const [title, words] = animate.mock.calls.map(([, { delay }]) => delay);
    expect(title).toBe(0);
    expect(words).toBeGreaterThan(title);
  });

  it("stays still when effects are off", () => {
    act(() => effectsStore.set(false));
    visit(["/rankings"]);
    expect(animate).not.toHaveBeenCalled();
  });

  it("stays still when the system asks for less motion", () => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
    visit(["/rankings"]);
    expect(animate).not.toHaveBeenCalled();
  });
});
