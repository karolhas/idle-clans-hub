import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

const LOGO = "/new_logo.png";
const LOGO_SHAPE = { "--art": `url("${LOGO}")` } as CSSProperties;

export default function Brand() {
  return (
    <Link href="/" className="ic-brand">
      <span className="ic-art" style={LOGO_SHAPE}>
        <Image src={LOGO} alt="" width={34} height={34} priority />
      </span>
      <span>Idle Clans Hub</span>
    </Link>
  );
}
