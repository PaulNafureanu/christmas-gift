type SixStrings = readonly [number, number, number, number, number, number];

export type Chord = {
  name: string;
  label: string;
  frets: SixStrings;
  fingers: SixStrings;
};
export const STRINGS = ['E', 'A', 'D', 'G', 'B', 'e'] as const;
export const OPEN_MIDI = [40, 45, 50, 55, 59, 64] as const;
export const CHORDS: readonly Chord[] = [
  {
    name: 'G',
    label: 'Sol major',
    frets: [3, 2, 0, 0, 0, 3],
    fingers: [2, 1, 0, 0, 0, 3],
  },
  {
    name: 'C',
    label: 'Do major',
    frets: [-1, 3, 2, 0, 1, 0],
    fingers: [0, 3, 2, 0, 1, 0],
  },
  {
    name: 'D',
    label: 'Re major',
    frets: [-1, -1, 0, 2, 3, 2],
    fingers: [0, 0, 0, 1, 3, 2],
  },
  {
    name: 'Em',
    label: 'Mi minor',
    frets: [0, 2, 2, 0, 0, 0],
    fingers: [0, 2, 3, 0, 0, 0],
  },
  {
    name: 'Am',
    label: 'La minor',
    frets: [-1, 0, 2, 2, 1, 0],
    fingers: [0, 0, 2, 3, 1, 0],
  },
  {
    name: 'E',
    label: 'Mi major',
    frets: [0, 2, 2, 1, 0, 0],
    fingers: [0, 2, 3, 1, 0, 0],
  },
];
export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}
export function chordNotes(chord: Chord): { string: number; midi: number }[] {
  return STRINGS.flatMap((_, string) => {
    const midi = stringNote(chord, string);
    return midi === undefined ? [] : [{ string, midi }];
  });
}
export function stringNote(chord: Chord, index: number): number | undefined {
  const fret = chord.frets[index];
  return fret === undefined || fret < 0 ? undefined : OPEN_MIDI[index] + fret;
}
