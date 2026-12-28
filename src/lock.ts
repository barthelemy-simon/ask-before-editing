/** What a pane shows, as far as the lock is concerned. */
export interface Shown {
    /** The note's file, compared by identity: a renamed note is still the same one. */
    note: object;
    locked: boolean;
    mode: string;
}

/** What is remembered of a pane between two checks. */
export interface Tracked extends Shown {
    /** The user confirmed they want to edit this note: true until the pane shows another one. */
    allowed: boolean;
}

export interface Decision {
    tracked: Tracked;
    /** The note must go back to reading view. */
    backToReading: boolean;
    /** Then ask whether to edit it anyway. */
    ask: boolean;
}

/**
 * What to do with a pane, from what it showed at the last check and what it shows now.
 *
 * Only asks when the same locked note was already in reading view: that is the user switching to editing. A note
 * that opens in editing view (the pane was in it, or it's the default) goes to reading view without a question.
 */
export function decide(before: Tracked | undefined, now: Shown): Decision {
    const same = before?.note === now.note ? before : undefined;
    const tracked: Tracked = { ...now, allowed: same?.allowed ?? false };
    const backToReading = now.locked && !tracked.allowed && now.mode === 'source';
    return { tracked, backToReading, ask: backToReading && same?.locked === true && same.mode === 'preview' };
}
