# NOTICE
This extension is entirely coded with Claude Code. If you do not like slop, pass on this one. If you wrapping and removal quality of life for your Gomponents - look now further.

# Gomponents for VS Code

Flutter-like **Wrap with** and **Remove** refactoring tools for [Gomponents](https://www.gomponents.com/) — the Go HTML component library.

## Features

### Wrap with Gomponent

Select a component (or place your cursor on one) and wrap it with a new parent component.

- **Keyboard shortcut:** `Cmd+Shift+W` (macOS) / `Ctrl+Shift+W` (Windows/Linux)
- **Command Palette:** `Gomponents: Wrap with Component...`
- **Right-click:** Gomponents → Wrap with Component
- **Lightbulb:** Click the refactor 💡 → Wrap with Gomponent...

Choose from a list of common HTML elements or enter a custom component name.

**Before:**
```go
P(
    Text("hello"),
)
```

**After wrapping with `Div`:**
```go
Div(
    P(
        Text("hello"),
    ),
)
```

### Remove Gomponent

Place your cursor on a component and remove it, promoting its children up one level.

- **Keyboard shortcut:** `Cmd+Shift+Delete` (macOS) / `Ctrl+Shift+Delete` (Windows/Linux)
- **Command Palette:** `Gomponents: Remove Component`
- **Right-click:** Gomponents → Remove Component
- **Lightbulb:** Click the refactor 💡 → Remove {ComponentName}

**Before:**
```go
Div(
    Class("container"),
    P(
        Text("hello"),
    ),
)
```

**After removing `Div`:**
```go
Class("container"),
P(
    Text("hello"),
),
```

## Extension Settings

| Setting | Default | Description |
|---|---|---|
| `gomponents.packagePrefix` | `""` | Package prefix for gomponents elements. Leave empty for dot-style imports (`Div`). Set to `html` for qualified imports (`html.Div`). |

### Import Style Examples

| `gomponents.packagePrefix` | Import Style | Component Call |
|---|---|---|
| `""` (default) | `. "github.com/maragudk/gomponents/html"` | `Div(...)` |
| `"html"` | `"github.com/maragudk/gomponents/html"` | `html.Div(...)` |
| `"h"` | `h "github.com/maragudk/gomponents/html"` | `h.Div(...)` |

## Requirements

- VS Code 1.110.0 or later
- Works with `.go` files

## Release Notes

### 0.0.1

Initial release:
- Wrap with Gomponent (QuickPick with 60+ HTML elements + custom input)
- Remove Gomponent (promotes children, handles indentation)
- Code action provider (lightbulb refactorings)
- Context menu integration
- Configurable package prefix for different import styles
