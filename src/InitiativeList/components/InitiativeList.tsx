import * as React from "react";
import type { Initiative } from "../dataverse/records";

export interface InitiativeListProps {
    initiatives: readonly Initiative[];
}

export function InitiativeList({ initiatives }: InitiativeListProps): React.ReactElement {
    if (initiatives.length === 0) {
        return <p>No initiatives to display.</p>;
    }

    return (
        <ul>
            {initiatives.map((i) => (
                <li key={i.pum_initiativeid}>{i.pum_name}</li>
            ))}
        </ul>
    );
}
