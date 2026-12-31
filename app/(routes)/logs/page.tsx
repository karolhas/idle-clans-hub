import { Suspense } from "react";
import LogsViewer from "@/components/logs/LogsViewer";

export default function LogsPage() {
  return (
    <div className="min-h-[calc(100vh-120px)] px-4 py-6">
      {/* ?q= and ?mode= in the URL are only known in the browser */}
      <Suspense>
        <LogsViewer />
      </Suspense>
    </div>
  );
}
