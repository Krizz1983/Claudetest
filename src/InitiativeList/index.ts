import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { App } from "./components/App";
import { mapDataset } from "./dataverse/records";

interface IInputs {
    initiatives: ComponentFramework.PropertyTypes.DataSet;
    pageSize: ComponentFramework.PropertyTypes.WholeNumberProperty;
}

type IOutputs = Record<string, never>;

export class InitiativeList implements ComponentFramework.StandardControl<IInputs, IOutputs> {
    private root: Root | undefined;

    public init(
        _context: ComponentFramework.Context<IInputs>,
        _notifyOutputChanged: () => void,
        _state: ComponentFramework.Dictionary,
        container: HTMLDivElement,
    ): void {
        this.root = createRoot(container);
    }

    public updateView(context: ComponentFramework.Context<IInputs>): void {
        if (!this.root) return;
        const initiatives = mapDataset(context.parameters.initiatives);
        const pageSize = Number(context.parameters.pageSize?.raw ?? 25);
        this.root.render(React.createElement(App, { initiatives, pageSize }));
    }

    public getOutputs(): IOutputs {
        return {} as IOutputs;
    }

    public destroy(): void {
        this.root?.unmount();
        this.root = undefined;
    }
}

export default InitiativeList;
