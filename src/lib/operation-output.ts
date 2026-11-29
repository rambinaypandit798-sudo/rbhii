export function readOperationOutput(output: unknown): unknown {
  if (typeof output !== 'string') return output;
  try { return JSON.parse(output); } catch { return output; }
}
export function previewHtml(output: unknown): string | null {
  const value = readOperationOutput(output);
  return value && typeof value === 'object' && 'html' in value && typeof value.html === 'string' ? value.html : null;
}