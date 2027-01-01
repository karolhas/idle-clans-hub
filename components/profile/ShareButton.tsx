"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { TbShare2 } from "react-icons/tb";
import type { SearchTab } from "@/utils/search/searchPath";

// Loaded only once somebody wants to share
const ShareWindow = dynamic(() => import("./ShareWindow"), { ssr: false });

interface ShareButtonProps {
  type: SearchTab;
  name: string;
}

export default function ShareButton({ type, name }: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="ic-btn ic-btn-sm"
      >
        <TbShare2 size={18} />
        Share
      </button>
      {isOpen && <ShareWindow type={type} name={name} onClose={close} />}
    </>
  );
}
