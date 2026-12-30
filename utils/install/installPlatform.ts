export type InstallPlatform =
  | "edge"
  | "chrome"
  | "android"
  | "safari-mac"
  | "safari-ios";

/** The first Safari with "Add to Dock". */
const MIN_MAC_SAFARI_VERSION = 17;

/** Chrome, Firefox and other browsers on iPhone also call themselves Safari. */
const OTHER_IOS_BROWSERS = /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|DuckDuckGo/;

/** Safari never offers installing, so it has to be recognised by its name. */
export function getInstallPlatform(
  userAgent: string,
  maxTouchPoints: number
): InstallPlatform {
  const safariVersion = /Version\/(\d+).*Safari\//.exec(userAgent)?.[1];
  const isMac = userAgent.includes("Macintosh");
  // An iPad introduces itself as a Mac, but no Mac has a touch screen
  const isIos =
    /iPhone|iPad|iPod/.test(userAgent) || (isMac && maxTouchPoints > 1);

  if (isIos && safariVersion && !OTHER_IOS_BROWSERS.test(userAgent)) {
    return "safari-ios";
  }
  if (isMac && !isIos && Number(safariVersion) >= MIN_MAC_SAFARI_VERSION) {
    return "safari-mac";
  }
  if (userAgent.includes("Android")) return "android";
  if (userAgent.includes("Edg/")) return "edge";
  return "chrome";
}

export const isSafari = (platform: InstallPlatform): boolean =>
  platform === "safari-mac" || platform === "safari-ios";
