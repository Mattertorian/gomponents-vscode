/**
 * Catalog of common gomponents elements for the QuickPick menu.
 * Names are stored without package prefix — the prefix is applied dynamically
 * based on the `gomponents.packagePrefix` setting.
 */

export interface ComponentEntry {
    name: string;
    category: string;
}

export const COMPONENT_LIST: ComponentEntry[] = [
    // Structural
    { name: "Div", category: "Structural" },
    { name: "Span", category: "Structural" },
    { name: "Section", category: "Structural" },
    { name: "Article", category: "Structural" },
    { name: "Main", category: "Structural" },
    { name: "Header", category: "Structural" },
    { name: "Footer", category: "Structural" },
    { name: "Nav", category: "Structural" },
    { name: "Aside", category: "Structural" },

    // Text / Inline
    { name: "P", category: "Text" },
    { name: "H1", category: "Text" },
    { name: "H2", category: "Text" },
    { name: "H3", category: "Text" },
    { name: "H4", category: "Text" },
    { name: "H5", category: "Text" },
    { name: "H6", category: "Text" },
    { name: "Strong", category: "Text" },
    { name: "Em", category: "Text" },
    { name: "Small", category: "Text" },
    { name: "BlockQuote", category: "Text" },
    { name: "Pre", category: "Text" },
    { name: "Code", category: "Text" },

    // Links & Media
    { name: "A", category: "Links & Media" },
    { name: "Img", category: "Links & Media" },
    { name: "Audio", category: "Links & Media" },
    { name: "Video", category: "Links & Media" },
    { name: "IFrame", category: "Links & Media" },

    // Lists
    { name: "Ul", category: "Lists" },
    { name: "Ol", category: "Lists" },
    { name: "Li", category: "Lists" },
    { name: "Dl", category: "Lists" },
    { name: "Dt", category: "Lists" },
    { name: "Dd", category: "Lists" },

    // Table
    { name: "Table", category: "Table" },
    { name: "THead", category: "Table" },
    { name: "TBody", category: "Table" },
    { name: "TFoot", category: "Table" },
    { name: "Tr", category: "Table" },
    { name: "Th", category: "Table" },
    { name: "Td", category: "Table" },

    // Form
    { name: "Form", category: "Form" },
    { name: "Input", category: "Form" },
    { name: "Button", category: "Form" },
    { name: "Select", category: "Form" },
    { name: "Option", category: "Form" },
    { name: "TextArea", category: "Form" },
    { name: "Label", category: "Form" },
    { name: "FieldSet", category: "Form" },
    { name: "Legend", category: "Form" },

    // Other
    { name: "Details", category: "Other" },
    { name: "Summary", category: "Other" },
    { name: "Dialog", category: "Other" },
    { name: "Figure", category: "Other" },
    { name: "FigCaption", category: "Other" },
];

/**
 * Returns the full component name with the configured prefix.
 */
export function withPrefix(prefix: string, name: string): string {
    if (prefix === "") {
        return name;
    }
    // Ensure prefix ends with a dot
    const p = prefix.endsWith(".") ? prefix : prefix + ".";
    return p + name;
}
