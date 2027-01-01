import Panel from "@/components/ui/Panel";
import { getDropSources } from "@/utils/items/dropSources";
import DropSourceTable from "./DropSourceTable";

/** Enemies, bosses and raids that drop the item; nothing when none does. */
export default function ItemSources({
  itemId,
  name,
}: {
  itemId: number;
  name: string;
}) {
  const sources = getDropSources(itemId);
  if (sources.length === 0) return null;

  return (
    <Panel title={`Where ${name} drops`}>
      <DropSourceTable sources={sources} />
    </Panel>
  );
}
