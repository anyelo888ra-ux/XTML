# XTML diagnostics

XTML diagnostics are structured records that tools can inspect instead of relying only on human-readable error strings.

## Diagnostic shape

Each diagnostic contains:

- `code`: stable identifier such as `XTML-E002`.
- `severity`: `error`, `warning` or `info`.
- `message`: explanation of the issue.
- `span.start` and `span.end`: source positions with zero-based offsets and one-based line/column values.

Parser errors are exposed through `XTMLDiagnosticError`. Its `diagnostic` property contains the structured record, while the error message remains suitable for terminal output.

## Current parser codes

| Code | Severity | Meaning |
| --- | --- | --- |
| `XTML-E001` | error | Closing tag has no matching open element. |
| `XTML-E002` | error | Closing tag does not match the most recently opened element. |
| `XTML-E003` | error | Opening tag name is invalid. |
| `XTML-E004` | error | An element is missing its closing tag. |

Warning codes such as `XTML-W001` are reserved for future semantic checks and are not emitted yet.

## AST source spans

Every parsed node, including the synthetic root node, exposes a `loc` span. Element spans begin at the opening tag and end after the matching closing tag. Self-closing and void elements end after their opening token.

## Stability

Diagnostic codes are intended to remain stable within a minor release line. New codes may be added as the language gains validation rules. Consumers should handle unknown codes gracefully.
