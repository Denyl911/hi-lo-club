export interface TheorySegment {
  text: string;
  bold: boolean;
}

/** Trocea por `**…**`; un `**` sin cerrar deja el resto en negrita. */
export function splitBold(text: string): TheorySegment[] {
  return text
    .split('**')
    .map((part, i) => ({ text: part, bold: i % 2 === 1 }))
    .filter((segment) => segment.text.length > 0);
}
