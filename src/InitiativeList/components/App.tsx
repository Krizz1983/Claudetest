import * as React from "react";
import { InitiativeList } from "./InitiativeList";
import type { Initiative } from "../dataverse/records";

export interface AppProps {
    initiatives: readonly Initiative[];
    pageSize: number;
}

export function App({ initiatives, pageSize }: AppProps): React.ReactElement {
    return (
        <div>
            <InitiativeList initiatives={initiatives} />
            <p>Page size: {pageSize}</p>
        </div>
    );
}
