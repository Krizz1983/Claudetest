export interface Initiative {
    pum_initiativeid: string;
    pum_name: string;
}

export function mapDataset(ds: ComponentFramework.PropertyTypes.DataSet): Initiative[] {
    const result: Initiative[] = [];
    for (const id of ds.sortedRecordIds) {
        const record = ds.records[id];
        if (!record) continue;
        result.push({
            pum_initiativeid: String(record.getValue("pum_initiativeid") ?? ""),
            pum_name: String(record.getValue("pum_name") ?? ""),
        });
    }
    return result;
}
