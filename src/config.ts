import * as vscode from "vscode";

/**
 * Returns the configured gomponents package prefix.
 * Defaults to "" (dot import style).
 * Examples: "" for dot imports, "html" for `html.Div(...)`, "h" for `h.Div(...)`.
 */
export function getPackagePrefix(): string {
    const config = vscode.workspace.getConfiguration("gomponents");
    return config.get<string>("packagePrefix", "");
}

/**
 * Returns the indentation string to use based on editor settings.
 */
export function getIndent(editor: vscode.TextEditor): string {
    if (editor.options.insertSpaces) {
        const size = (editor.options.tabSize as number) || 4;
        return " ".repeat(size);
    }
    return "\t";
}
