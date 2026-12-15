export type DiagnosticSeverity = "error" | "warning" | "info";

export interface SourcePosition {
  offset: number;
  line: number;
  column: number;
}

export interface SourceSpan {
  start: SourcePosition;
  end: SourcePosition;
}

export interface XTMLDiagnostic {
  code: string;
  severity: DiagnosticSeverity;
  message: string;
  span: SourceSpan;
}

export class XTMLDiagnosticError extends Error {
  readonly diagnostic: XTMLDiagnostic;

  constructor(diagnostic: XTMLDiagnostic) {
    super(`XTML ${diagnostic.code} at ${diagnostic.span.start.line}:${diagnostic.span.start.column}: ${diagnostic.message}`);
    this.name = "XTMLDiagnosticError";
    this.diagnostic = diagnostic;
  }
}

export function positionAt(source: string, offset: number): SourcePosition {
  const safeOffset = Math.max(0, Math.min(offset, source.length));
  const before = source.slice(0, safeOffset);
  const lineBreak = before.lastIndexOf("\n");
  return {
    offset: safeOffset,
    line: before.split("\n").length,
    column: safeOffset - lineBreak
  };
}

export function createDiagnostic(
  source: string,
  code: string,
  message: string,
  startOffset: number,
  endOffset = startOffset,
  severity: DiagnosticSeverity = "error"
): XTMLDiagnostic {
  return {
    code,
    severity,
    message,
    span: {
      start: positionAt(source, startOffset),
      end: positionAt(source, endOffset)
    }
  };
}
