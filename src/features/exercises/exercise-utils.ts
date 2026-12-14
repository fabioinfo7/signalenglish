export function normalizeExerciseAnswer(value: string): string {
  return value.toLocaleLowerCase('en-US').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

export function compareExerciseAnswer(expected: string, actual: string): boolean {
  return normalizeExerciseAnswer(expected) === normalizeExerciseAnswer(actual);
}

export function createGap(sentence: string): { prompt: string; answer: string } {
  const words = sentence.trim().split(/\s+/);
  const index = words.length > 1 ? 1 : words.findIndex(word => /[a-z]/i.test(word));
  if (index < 0) return { prompt: sentence, answer: '' };
  const answer = words[index]!.replace(/^[^a-z]+|[^a-z]+$/gi, '');
  words[index] = words[index]!.replace(/[a-z]+/i, '_____');
  return { prompt: words.join(' '), answer };
}

export function scrambleWords(sentence: string): string[] {
  const words = sentence.trim().split(/\s+/);
  return words.map((word, index) => ({ word, sort: (index * 7 + 3) % words.length }))
    .toSorted((a, b) => b.sort - a.sort).map(item => item.word);
}
