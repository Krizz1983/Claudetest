import { describe, it, expect } from "vitest";
import { render, screen, within, act } from "@testing-library/react";
import { InitiativeList } from "../InitiativeList/components/InitiativeList";
import { App } from "../InitiativeList/components/App";
// Aliased: the control class is named after InitiativeList, which collides with
// the example InitiativeList component import above when the control is itself
// named "InitiativeList" (as the starter is).
import { InitiativeList as InitiativeListControl } from "../InitiativeList/index";
import { makeMockContext } from "./helpers/mockContext";
import type { Initiative } from "../InitiativeList/dataverse/records";

const fixtures: Initiative[] = [
    { pum_initiativeid: "id-1", pum_name: "Customer 360 Platform" },
    { pum_initiativeid: "id-2", pum_name: "Cloud Migration Phase II" },
];

describe("InitiativeList component", () => {
    it("renders one row per initiative", () => {
        render(<InitiativeList initiatives={fixtures} />);
        expect(screen.getByText("Customer 360 Platform")).toBeInTheDocument();
        expect(screen.getByText("Cloud Migration Phase II")).toBeInTheDocument();
    });

    it("renders an empty-state message when there are no initiatives", () => {
        render(<InitiativeList initiatives={[]} />);
        expect(screen.getByText(/no initiatives/i)).toBeInTheDocument();
    });
});

describe("App component", () => {
    it("renders the InitiativeList rows", () => {
        render(<App initiatives={fixtures} pageSize={25} />);
        expect(screen.getByText("Customer 360 Platform")).toBeInTheDocument();
    });

    it("shows the configured pageSize in a status line", () => {
        render(<App initiatives={fixtures} pageSize={42} />);
        expect(screen.getByText(/page size: 42/i)).toBeInTheDocument();
    });
});

describe("InitiativeList PCF control (integration)", () => {
    it("renders rows derived from the dataset into the host container", async () => {
        const control = new InitiativeListControl();
        const ctx = makeMockContext({
            initiatives: [
                { pum_initiativeid: "id-1", pum_name: "First" },
                { pum_initiativeid: "id-2", pum_name: "Second" },
            ],
            pageSize: 10,
        });
        const container = document.createElement("div");
        document.body.appendChild(container);

        await act(async () => {
            control.init(ctx, () => undefined, {}, container);
            control.updateView(ctx);
        });

        expect(within(container).getByText("First")).toBeInTheDocument();
        expect(within(container).getByText("Second")).toBeInTheDocument();
        expect(within(container).getByText(/page size: 10/i)).toBeInTheDocument();

        await act(async () => {
            control.destroy();
        });
        container.remove();
    });

    it("getOutputs returns an empty object", () => {
        const control = new InitiativeListControl();
        expect(control.getOutputs()).toEqual({});
    });
});
