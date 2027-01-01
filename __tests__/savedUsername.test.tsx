/** @jest-environment jsdom */
import { act, renderHook } from "@testing-library/react";
import { useSavedUsername } from "@/hooks/useSavedUsername";
import {
  chooseCharacter,
  forgetCharacter,
  saveCharacter,
} from "@/lib/store/characters";

beforeEach(() => {
  localStorage.clear();
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

/** Opens a calculator, types a name if given and returns the name it shows. */
const visitCalculator = (typedName?: string) => {
  const { result, unmount } = renderHook(() => useSavedUsername(jest.fn()));
  if (typedName) act(() => result.current[1](typedName));
  act(() => {
    jest.advanceTimersByTime(1000);
  });
  const [name] = result.current;
  unmount();
  return name;
};

it("keeps the name typed in another calculator", () => {
  saveCharacter({ name: "HSK" });
  expect(visitCalculator()).toBe("HSK");
  visitCalculator("xMatt");
  expect(visitCalculator()).toBe("xMatt");
});

it("goes back to the character that the player picks again", () => {
  saveCharacter({ name: "HSK" });
  visitCalculator("xMatt");
  chooseCharacter("HSK");
  expect(visitCalculator()).toBe("HSK");
});

it("follows a switch, a new and a removed character", () => {
  saveCharacter({ name: "HSK" });
  visitCalculator();
  saveCharacter({ name: "Hahns" });
  expect(visitCalculator()).toBe("Hahns");
  chooseCharacter("HSK");
  expect(visitCalculator()).toBe("HSK");
  forgetCharacter("HSK");
  expect(visitCalculator()).toBe("Hahns");
});
