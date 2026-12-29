import { renderHook, act } from "@testing-library/react";
import { useTableData } from "@/hooks/useTableData";

const items = Array.from({ length: 45 }, (_, i) => ({ name: `Item ${i}` }));
const searchFields: "name"[] = ["name"];

describe("useTableData", () => {
    it("goes back to the first page when the search changes", () => {
        const { result } = renderHook(() =>
            useTableData(items, { searchFields, pageSize: 20 })
        );

        act(() => result.current.setPage(3));
        expect(result.current.page).toBe(3);

        act(() => result.current.setQuery("item"));
        expect(result.current.page).toBe(1);
        expect(result.current.totalItems).toBe(45);
    });
});
