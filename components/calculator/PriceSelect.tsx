import Select from "@/components/ui/Select";
import type { PriceSource } from "@/types/pet.types";

const OPTIONS: { value: PriceSource; label: string }[] = [
  { value: "game", label: "Game shop" },
  { value: "market", label: "Player market (24h average)" },
];

interface PriceSelectProps {
  id: string;
  label: string;
  value: PriceSource;
  onChange: (value: PriceSource) => void;
  isLoading: boolean;
  isError: boolean;
}

/** Where the prices come from, and whether they are here yet. */
export default function PriceSelect({
  isLoading,
  isError,
  ...select
}: PriceSelectProps) {
  return (
    <Select
      {...select}
      options={OPTIONS}
      note={
        isError ? (
          <span role="alert" className="ic-loss">
            Market prices did not load, so game prices are used.
          </span>
        ) : (
          isLoading && "Loading prices"
        )
      }
    />
  );
}
