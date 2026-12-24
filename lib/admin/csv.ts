/**
 * Spreadsheet file for a French Excel: semicolons, and a mark at the start so accents are read well.
 * Names and messages come from strangers: a text starting with = + - @ would run as a formula, so it gets a quote in front.
 */
export function toCsv(rows: string[][]) {
  const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;
  return "\uFEFF" + rows.map((row) => row.map(cell).join(";")).join("\r\n");
}
