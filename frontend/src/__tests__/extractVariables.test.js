// extractVariables.test.js
// Tests for the {{ variable }} parser used by TextNode

const extractVariables = (text) => {
  const regex = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;
  const vars = []; let m;
  while ((m = regex.exec(text)) !== null)
    if (!vars.includes(m[1])) vars.push(m[1]);
  return vars;
};

describe('extractVariables', () => {
  test('extracts a single variable', () => {
    expect(extractVariables('Hello {{name}}')).toEqual(['name']);
  });

  test('extracts multiple unique variables', () => {
    expect(extractVariables('{{a}} and {{b}}')).toEqual(['a', 'b']);
  });

  test('deduplicates repeated variables', () => {
    expect(extractVariables('{{x}} plus {{x}}')).toEqual(['x']);
  });

  test('handles whitespace inside braces', () => {
    expect(extractVariables('{{ city }} and {{ country }}')).toEqual(['city', 'country']);
  });

  test('ignores invalid identifiers (numbers, hyphens)', () => {
    expect(extractVariables('{{123}} and {{my-var}}')).toEqual([]);
  });

  test('returns empty array when no variables', () => {
    expect(extractVariables('plain text')).toEqual([]);
  });

  test('handles underscore and $ prefixed identifiers', () => {
    expect(extractVariables('{{_private}} and {{$special}}')).toEqual(['_private', '$special']);
  });

  test('handles multiple lines', () => {
    expect(extractVariables('{{query}}\n{{context}}\n{{query}}')).toEqual(['query', 'context']);
  });
});
