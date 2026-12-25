import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHORDS,
  chordNotes,
  midiToFrequency,
  stringNote,
} from '../src/chords.ts';
const classes = {
  G: [2, 7, 11],
  C: [0, 4, 7],
  D: [2, 6, 9],
  Em: [4, 7, 11],
  Am: [0, 4, 9],
  E: [4, 8, 11],
};
test('each chart yields the correct triad and playable strings', () => {
  for (const c of CHORDS) {
    assert.equal(c.frets.length, 6);
    assert.deepEqual(
      [...new Set(chordNotes(c).map((n) => n.midi % 12))].sort((a, b) => a - b),
      classes[c.name],
    );
    for (let i = 0; i < 6; i++)
      assert.equal(
        stringNote(c, i),
        chordNotes(c).find((n) => n.string === i)?.midi,
      );
    assert.ok(
      c.fingers.every((f, i) => (c.frets[i] <= 0 ? f === 0 : f >= 1 && f <= 4)),
    );
  }
});
test('standard concert A', () => assert.equal(midiToFrequency(69), 440));
