import Image from "next/image";
import Link from "next/link";

export default function Brand() {
  return (
    <Link href="/" className="ic-brand">
      <Image src="/new_logo.png" alt="" width={34} height={34} priority />
      <span>Idle Clans Hub</span>
    </Link>
  );
}
