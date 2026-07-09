import type { Initiative } from "../../InitiativeList/dataverse/records";

interface MockOptions {
    initiatives: Initiative[];
    pageSize?: number;
}

interface IInputs {
    initiatives: ComponentFramework.PropertyTypes.DataSet;
    pageSize: ComponentFramework.PropertyTypes.WholeNumberProperty;
}

export function makeMockContext(opts: MockOptions): ComponentFramework.Context<IInputs> {
    const records: Record<string, { getValue: (col: string) => string }> = {};
    for (const i of opts.initiatives) {
        records[i.pum_initiativeid] = {
            getValue: (col: string) => {
                if (col === "pum_initiativeid") return i.pum_initiativeid;
                if (col === "pum_name") return i.pum_name;
                throw new Error(`unexpected column: ${col}`);
            },
        };
    }
    const dataset = {
        sortedRecordIds: opts.initiatives.map((i) => i.pum_initiativeid),
        records,
    } as unknown as ComponentFramework.PropertyTypes.DataSet;

    return {
        parameters: {
            initiatives: dataset,
            pageSize: { raw: opts.pageSize ?? 25 } as ComponentFramework.PropertyTypes.WholeNumberProperty,
        },
    } as ComponentFramework.Context<IInputs>;
}
