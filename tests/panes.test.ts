import { beforeEach, describe, expect, it } from 'vitest';
import { Panes } from '../src/panes';
import { DEFAULTS, readSettings } from '../src/settings';
import { texts } from '../src/texts';
import { MarkdownView, setLanguage } from './obsidian';

const LOCKED = 'ask-before-editing-locked';
const UNLOCKED = 'ask-before-editing-unlocked';
const HIDE = 'ask-before-editing-hide-properties';

const locked = { basename: 'Home', frontmatter: { locked: true } as Record<string, unknown> };
const free = { basename: 'Free', frontmatter: {} as Record<string, unknown> };

let view: MarkdownView;
let panes: Panes;
let settings = DEFAULTS;
let asked: { name: string; edit: () => void }[];
/** Runs once, while the pane is being switched. */
let meanwhile: (() => void) | undefined;

/** Lets the promises started by an event finish. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
    view = new MarkdownView();
    asked = [];
    settings = DEFAULTS;
    meanwhile = undefined;
    const leaf = {
        view,
        getViewState: () => ({ type: 'markdown', state: { mode: view.mode } }),
        setViewState: async ({ state }: { state: { mode: string } }) => {
            view.mode = state.mode;
            // Obsidian draws its own icon, then tells about the change.
            if (view.modeButtonEl) view.modeButtonEl.icon = state.mode === 'preview' ? 'lucide-edit-3' : 'lucide-book-open';
            meanwhile?.();
            meanwhile = undefined;
            panes.checkAll();
        },
    };
    const app = {
        workspace: { iterateAllLeaves: (each: (l: typeof leaf) => void) => each(leaf) },
        metadataCache: { getFileCache: (note: typeof locked) => ({ frontmatter: note.frontmatter }) },
    };
    panes = new Panes(app as never, () => settings, (name, edit) => asked.push({ name, edit }));
});

async function show(note: typeof locked, mode: string) {
    view.file = note;
    view.mode = mode;
    view.modeButtonEl!.icon = mode === 'preview' ? 'lucide-edit-3' : 'lucide-book-open';
    panes.checkAll();
    await settle();
}

async function editAnyway() {
    await show(locked, 'preview');
    await show(locked, 'source');
    asked[0].edit();
    await settle();
}

describe('a pane', () => {
    it('shows a padlock on a locked note, and the pencil again on another one', async () => {
        await show(locked, 'preview');
        expect(view.modeButtonEl!.icon).toBe('lucide-lock');
        expect([...view.containerEl.classes]).toEqual([LOCKED, HIDE]);

        view.file = free;
        panes.checkAll();
        expect(view.modeButtonEl!.icon).toBe('lucide-edit-3');
        expect(view.containerEl.classes.size).toBe(0);
    });

    it('goes back to reading view and asks once', async () => {
        await show(locked, 'preview');
        await show(locked, 'source');
        expect(view.mode).toBe('preview');
        expect(asked.map(({ name }) => name)).toEqual(['Home']);
        expect(view.modeButtonEl!.icon).toBe('lucide-lock');
    });

    it('opens a locked note in reading view when the pane was editing another one', async () => {
        await show(free, 'source');
        await show(locked, 'source');
        expect(view.mode).toBe('preview');
        expect(asked).toEqual([]);
    });

    it('is edited after confirmation, with a banner and a button to lock it again', async () => {
        await editAnyway();
        expect(view.mode).toBe('source');
        expect([...view.containerEl.classes]).toEqual([UNLOCKED]);
        expect(view.containerEl.properties.get('--ask-before-editing-banner')).toContain('Page unlocked');
        expect(view.modeButtonEl!.icon).toBe('lucide-book-open');
        expect(view.actions).toHaveLength(1);

        await view.actions[0].onClick();
        await settle();
        expect(view.mode).toBe('preview');
        expect(view.actions[0].removed).toBe(true);
        expect([...view.containerEl.classes]).toEqual([LOCKED, HIDE]);
        expect(asked).toHaveLength(1);
    });

    it('locks again once the note is left', async () => {
        await editAnyway();
        await show(free, 'source');
        expect(view.actions[0].removed).toBe(true);
        await show(locked, 'source');
        expect(view.mode).toBe('preview');
        expect(asked).toHaveLength(1);
    });

    it('ignores a confirmation given after the note was left', async () => {
        await show(locked, 'preview');
        await show(locked, 'source');
        await show(free, 'preview');
        asked[0].edit();
        await settle();
        expect(view.mode).toBe('preview');
        expect(view.containerEl.classes.size).toBe(0);
    });

    it('checks the note opened while the pane was being switched', async () => {
        await show(locked, 'preview');
        meanwhile = () => (view.file = free);
        await show(locked, 'source');
        expect(asked).toEqual([]);
        expect(view.containerEl.classes.size).toBe(0);
    });

    it('works without the header button, which is not in the API', async () => {
        view.modeButtonEl = null;
        view.file = locked;
        view.mode = 'source';
        panes.checkAll();
        await settle();
        expect(view.mode).toBe('preview');
        expect(view.containerEl.classes.has(LOCKED)).toBe(true);
    });

    it('reads the property chosen in the settings', async () => {
        settings = { ...DEFAULTS, property: 'verrou', hideProperties: false };
        await show(locked, 'preview');
        expect(view.containerEl.classes.size).toBe(0);
        await show({ basename: 'Accueil', frontmatter: { verrou: true } }, 'preview');
        expect([...view.containerEl.classes]).toEqual([LOCKED]);
    });

    it('is left as Obsidian draws it when the plugin is turned off', async () => {
        await editAnyway();
        panes.clear();
        expect(view.containerEl.classes.size).toBe(0);
        expect(view.containerEl.properties.size).toBe(0);
        expect(view.actions[0].removed).toBe(true);
        await show(locked, 'preview');
        panes.clear();
        expect(view.modeButtonEl!.icon).toBe('lucide-edit-3');
    });
});

describe('readSettings', () => {
    it('falls back to the defaults', () => {
        expect(readSettings(null)).toEqual(DEFAULTS);
        expect(readSettings({ property: '  ', hideProperties: 'no', language: 'de' })).toEqual(DEFAULTS);
        expect(readSettings({ property: ' verrou ', hideProperties: false, language: 'fr' })).toEqual({
            property: 'verrou',
            hideProperties: false,
            language: 'fr',
        });
    });
});

describe('texts', () => {
    it("follow Obsidian's language, unless one is chosen", () => {
        setLanguage('fr');
        expect(texts('auto').title).toBe('Page verrouillée');
        setLanguage('de');
        expect(texts('auto').title).toBe('Locked page');
        setLanguage('en');
        expect(texts('fr').title).toBe('Page verrouillée');
    });
});
