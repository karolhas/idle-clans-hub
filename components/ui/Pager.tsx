import { TbChevronLeft, TbChevronRight } from "react-icons/tb";

interface PagerProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export default function Pager({ page, totalPages, onChange }: PagerProps) {
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label="Pages"
      className="flex items-center justify-center gap-3 border-t border-line pt-2"
    >
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="ic-iconbtn"
      >
        <TbChevronLeft size={20} />
      </button>
      <span className="ic-small ic-soft">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="ic-iconbtn"
      >
        <TbChevronRight size={20} />
      </button>
    </nav>
  );
}
