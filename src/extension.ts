import * as vscode from "vscode";
import { wrapWithComponent } from "./wrapWithComponent";
import { removeComponent } from "./removeComponent";
import {
    GomponentsCodeActionProvider,
    WRAP_COMMAND,
    REMOVE_COMMAND,
} from "./codeActionProvider";

export function activate(context: vscode.ExtensionContext) {
    console.log("Gomponents VS Code extension is now active!");

    // Register commands
    context.subscriptions.push(
        vscode.commands.registerTextEditorCommand(WRAP_COMMAND, wrapWithComponent)
    );

    context.subscriptions.push(
        vscode.commands.registerTextEditorCommand(REMOVE_COMMAND, removeComponent)
    );

    // Register code action provider for Go files
    context.subscriptions.push(
        vscode.languages.registerCodeActionsProvider(
            { language: "go", scheme: "file" },
            new GomponentsCodeActionProvider(),
            {
                providedCodeActionKinds:
                    GomponentsCodeActionProvider.providedCodeActionKinds,
            }
        )
    );
}

export function deactivate() {}
