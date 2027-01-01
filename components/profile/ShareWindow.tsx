"use client";

import { useRef, useState } from "react";
import { TbCheck, TbCopy } from "react-icons/tb";
import Pic from "@/components/ui/Pic";
import Window from "@/components/ui/Window";
import { themeStore } from "@/lib/store/preferences";
import { THEMES, type ThemeId } from "@/utils/preferences/themes";
import type { SearchTab } from "@/utils/search/searchPath";
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  getCardPath,
  getShareUrl,
} from "@/utils/share/shareLinks";

const MAX_WIDTH = 640;
const LINK_ID = "share-link";

interface ShareWindowProps {
  type: SearchTab;
  name: string;
  onClose: () => void;
}

/** Link to a profile, with the card that chats show under it. */
export default function ShareWindow({ type, name, onClose }: ShareWindowProps) {
  const [theme, setTheme] = useState<ThemeId>(themeStore.use());
  const url = getShareUrl(type, name, theme);

  return (
    <Window
      title={`Share ${name}`}
      subtitle="Discord and other chats show this card under the link."
      onClose={onClose}
      maxWidth={MAX_WIDTH}
      footer={<CopyLink key={url} url={url} />}
    >
      <div className="ic-stack">
        <CardPreview key={theme} type={type} name={name} theme={theme} />
        <div role="radiogroup" aria-label="Card theme" className="ic-gems">
          {THEMES.map(({ id, name: title, image }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={id === theme}
              onClick={() => setTheme(id)}
              className="ic-gem"
            >
              <Pic src={`/gameimages/${image}.png`} size={40} />
              {title}
            </button>
          ))}
        </div>
      </div>
    </Window>
  );
}

type PreviewState = "loading" | "ready" | "failed";

function CardPreview({
  type,
  name,
  theme,
}: {
  type: SearchTab;
  name: string;
  theme: ThemeId;
}) {
  const [state, setState] = useState<PreviewState>("loading");
  return (
    <div className="ic-cardpreview" aria-busy={state === "loading"}>
      {state === "failed" ? (
        <p className="ic-small ic-muted">
          The card did not load. The link still works.
        </p>
      ) : (
        // Drawn by the server, so there is nothing left to optimise
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={getCardPath(type, name, theme)}
          alt={`Card of ${name}`}
          width={CARD_WIDTH}
          height={CARD_HEIGHT}
          onLoad={() => setState("ready")}
          onError={() => setState("failed")}
          data-ready={state === "ready"}
        />
      )}
    </div>
  );
}

function CopyLink({ url }: { url: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isCopied, setIsCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setIsCopied(true);
    } catch {
      // Without access to the clipboard the player copies the marked text
      inputRef.current?.select();
    }
  };

  return (
    <div className="ic-sharelink">
      <label htmlFor={LINK_ID} className="ic-label">
        Link
      </label>
      <div className="flex gap-2">
        <input
          ref={inputRef}
          id={LINK_ID}
          readOnly
          value={url}
          onFocus={(event) => event.target.select()}
          className="ic-input min-w-0 flex-1"
        />
        <button
          type="button"
          onClick={copy}
          className="ic-btn ic-btn-primary flex-none"
        >
          {isCopied ? <TbCheck size={18} /> : <TbCopy size={18} />}
          {isCopied ? "Copied" : "Copy link"}
        </button>
      </div>
      <p role="status" className="sr-only">
        {isCopied ? "Link copied" : ""}
      </p>
    </div>
  );
}
