import LogsViewer from "@/components/logs/LogsViewer";

// The page depends on ?q= and ?mode= in the URL
export const dynamic = "force-dynamic";

export default function LogsPage() {
  return (
    <div className="min-h-[calc(100vh-120px)] px-4 py-6">
      <LogsViewer />
    </div>
  );
}
