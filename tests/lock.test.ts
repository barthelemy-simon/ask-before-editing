import { describe, expect, it } from 'vitest';
import { decide, type Shown } from '../src/lock';

const note = {};
const reading: Shown = { note, locked: true, mode: 'preview' };
const editing: Shown = { note, locked: true, mode: 'source' };
const seen = (shown: Shown, allowed = false) => ({ ...shown, allowed });

describe('decide', () => {
    it('leaves a note that is not locked alone', () => {
        expect(decide(undefined, { ...editing, locked: false })).toMatchObject({ backToReading: false, ask: false });
    });

    it('opens a locked note in reading view, without a question', () => {
        expect(decide(undefined, editing)).toMatchObject({ backToReading: true, ask: false });
    });

    it('asks when the user switches a locked note to editing', () => {
        expect(decide(seen(reading), editing)).toMatchObject({ backToReading: true, ask: true });
    });

    it('does not ask when the pane showed another note, even a locked one', () => {
        expect(decide(seen({ ...reading, note: {} }), editing)).toMatchObject({ backToReading: true, ask: false });
    });

    it('does not ask when the note has just been locked while being edited', () => {
        expect(decide(seen({ ...editing, locked: false }), editing)).toMatchObject({ backToReading: true, ask: false });
    });

    it('lets a note be edited once confirmed, back and forth with reading view', () => {
        expect(decide(seen(reading, true), editing)).toMatchObject({ backToReading: false, tracked: { allowed: true } });
        expect(decide(seen(editing, true), reading).tracked.allowed).toBe(true);
    });

    it('forgets the confirmation once the pane shows another note', () => {
        expect(decide(seen(editing, true), { ...editing, note: {} })).toMatchObject({ backToReading: true, ask: false });
    });
});
