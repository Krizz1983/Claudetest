import { describe, it, expect } from "vitest";
import { mapDataset, type Initiative } from "../InitiativeList/dataverse/records";

interface FakeRecord {
    getValue: (col: string) => string;
}

function fakeDataset(rows: Array<{ id: string; name: string }>): ComponentFramework.PropertyTypes.DataSet {
    const records: Record<string, FakeRecord> = {};
    for (const r of rows) {
        records[r.id] = {
            getValue: (col: string): string => {
                if (col === "pum_initiativeid") return r.id;
                if (col === "pum_name") return r.name;
                throw new Error(`unexpected column: ${col}`);
            },
        };
    }
    return {
        sortedRecordIds: rows.map((r) => r.id),
        records: records as unknown as ComponentFramework.PropertyTypes.DataSet["records"],
    } as unknown as ComponentFramework.PropertyTypes.DataSet;
}

describe("mapDataset", () => {
    it("maps an empty dataset to an empty array", () => {
        const result: Initiative[] = mapDataset(fakeDataset([]));
        expect(result).toEqual([]);
    });

    it("maps a populated dataset to typed Initiatives in order", () => {
        const ds = fakeDataset([
            { id: "id-1", name: "First" },
            { id: "id-2", name: "Second" },
        ]);
        const result = mapDataset(ds);
        expect(result).toEqual([
            { pum_initiativeid: "id-1", pum_name: "First" },
            { pum_initiativeid: "id-2", pum_name: "Second" },
        ]);
    });

    it("skips records whose id is in sortedRecordIds but missing from records map", () => {
        const ds = fakeDataset([{ id: "id-1", name: "Only" }]);
        ds.sortedRecordIds = ["id-1", "id-missing"];
        const result = mapDataset(ds);
        expect(result).toEqual([{ pum_initiativeid: "id-1", pum_name: "Only" }]);
    });
});
