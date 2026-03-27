import * as vscode from "vscode";
import { findComponentAtCursor } from "./parsing";

export const WRAP_COMMAND = "gomponents-vscode.wrapWithComponent";
export const REMOVE_COMMAND = "gomponents-vscode.removeComponent";

export class GomponentsCodeActionProvider implements vscode.CodeActionProvider {
    public static readonly providedCodeActionKinds = [
        vscode.CodeActionKind.Refactor,
    ];

    provideCodeActions(
        document: vscode.TextDocument,
        range: vscode.Range | vscode.Selection,
    ): vscode.CodeAction[] | undefined {
        const actions: vscode.CodeAction[] = [];

        // Always offer "Wrap with Gomponent" — works with selection or component at cursor
        const wrapAction = new vscode.CodeAction(
            "Wrap with Gomponent...",
            vscode.CodeActionKind.Refactor
        );
        wrapAction.command = {
            command: WRAP_COMMAND,
            title: "Wrap with Gomponent...",
        };
        actions.push(wrapAction);

        // Offer "Remove Gomponent" only if cursor is on/in a component
        const cursorPos = range instanceof vscode.Selection ? range.active : range.start;
        const component = findComponentAtCursor(document, cursorPos);
        if (component) {
            const removeAction = new vscode.CodeAction(
                `Remove ${component.name}`,
                vscode.CodeActionKind.Refactor
            );
            removeAction.command = {
                command: REMOVE_COMMAND,
                title: `Remove ${component.name}`,
            };
            actions.push(removeAction);
        }

        return actions;
    }
}
