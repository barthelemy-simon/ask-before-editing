import { type App, MarkdownView, setIcon, type TFile, type WorkspaceLeaf } from 'obsidian';
import { decide, type Tracked } from './lock';
import type { Settings } from './settings';
import { texts } from './texts';

const LOCKED = 'ask-before-editing-locked';
const UNLOCKED = 'ask-before-editing-unlocked';
const HIDE = 'ask-before-editing-hide-properties';
const BANNER = '--ask-before-editing-banner';
const PADLOCK = 'lucide-lock';

/** Not in Obsidian's API: the reading / editing button of the note's header. Without it, only the padlock is missing. */
type WithModeButton = MarkdownView & { modeButtonEl?: HTMLElement | null };

/** Keeps every pane showing a locked note in reading view, and asks before it's edited. */
export class Panes {
    private readonly tracked = new WeakMap<MarkdownView, Tracked>();
    /** Views being switched by {@link check}: the events this causes are ignored. */
    private readonly busy = new WeakSet<MarkdownView>();
    private readonly relockButtons = new Map<MarkdownView, HTMLElement>();

    constructor(
        private readonly app: App,
        private readonly settings: () => Settings,
        /** Asks whether to edit the note, and calls `edit` if so. */
        private readonly confirm: (name: string, edit: () => void) => void,
    ) {}

    checkAll(): void {
        this.app.workspace.iterateAllLeaves((leaf) => void this.check(leaf));
        for (const [view, button] of this.relockButtons) {
            if (!view.containerEl.isConnected) {
                button.remove();
                this.relockButtons.delete(view);
            }
        }
    }

    checkNote(note: TFile): void {
        this.app.workspace.iterateAllLeaves((leaf) => {
            if (leaf.view instanceof MarkdownView && leaf.view.file === note) void this.check(leaf);
        });
    }

    async check(leaf: WorkspaceLeaf): Promise<void> {
        const { view } = leaf;
        if (!(view instanceof MarkdownView) || !view.file || this.busy.has(view)) return;
        const note = view.file;
        const { tracked, backToReading, ask } = decide(this.tracked.get(view), {
            note,
            locked: this.isLocked(note),
            mode: view.getMode(),
        });
        this.tracked.set(view, tracked);
        this.dress(leaf, view, tracked);
        if (!backToReading) return;

        this.busy.add(view);
        try {
            await switchTo('preview', leaf);
        } finally {
            this.busy.delete(view);
        }
        tracked.mode = view.getMode();
        this.dress(leaf, view, tracked);
        // Another note was opened in the pane meanwhile.
        const stillThere = () => view.file === note && this.tracked.get(view)?.note === note;
        if (!stillThere()) return this.check(leaf);
        if (!ask) return;
        this.confirm(note.basename, () => {
            const current = this.tracked.get(view);
            if (!current || !stillThere()) return;
            current.allowed = true;
            void switchTo('source', leaf).then(() => this.check(leaf));
        });
    }

    /** Leaves every pane as Obsidian draws it. */
    clear(): void {
        this.app.workspace.iterateAllLeaves(({ view }) => {
            if (!(view instanceof MarkdownView)) return;
            view.containerEl.classList.remove(LOCKED, UNLOCKED, HIDE);
            view.containerEl.style.removeProperty(BANNER);
            this.showPadlock(view, false);
        });
        for (const button of this.relockButtons.values()) button.remove();
        this.relockButtons.clear();
    }

    private isLocked(note: TFile): boolean {
        return this.app.metadataCache.getFileCache(note)?.frontmatter?.[this.settings().property] === true;
    }

    private dress(leaf: WorkspaceLeaf, view: MarkdownView, { locked, allowed }: Tracked): void {
        const { classList, style } = view.containerEl;
        const unlocked = locked && allowed;
        classList.toggle(LOCKED, locked && !allowed);
        classList.toggle(UNLOCKED, unlocked);
        classList.toggle(HIDE, locked && !allowed && this.settings().hideProperties);
        if (unlocked) style.setProperty(BANNER, JSON.stringify(texts(this.settings().language).banner));
        else style.removeProperty(BANNER);
        this.showPadlock(view, locked && !allowed);

        const button = this.relockButtons.get(view);
        if (unlocked && !button) {
            this.relockButtons.set(
                view,
                view.addAction('lock', texts(this.settings().language).relock, () => void this.relock(leaf, view)),
            );
        } else if (!unlocked && button) {
            button.remove();
            this.relockButtons.delete(view);
        }
    }

    private async relock(leaf: WorkspaceLeaf, view: MarkdownView): Promise<void> {
        const tracked = this.tracked.get(view);
        if (!tracked) return;
        tracked.allowed = false;
        await switchTo('preview', leaf);
        await this.check(leaf);
    }

    /**
     * A padlock instead of the pencil. The icon itself is replaced, not only its look: on the iPhone, Obsidian draws
     * the header's buttons from their icons.
     */
    private showPadlock(view: WithModeButton, locked: boolean): void {
        const button = view.modeButtonEl;
        if (!button) return;
        const shown = button.querySelector(`.${PADLOCK}`) !== null;
        const reading = view.getMode() === 'preview';
        if (locked && reading && !shown) setIcon(button, PADLOCK);
        else if (shown && !(locked && reading)) setIcon(button, reading ? 'lucide-edit-3' : 'lucide-book-open');
    }
}

async function switchTo(mode: 'preview' | 'source', leaf: WorkspaceLeaf): Promise<void> {
    const current = leaf.getViewState();
    await leaf.setViewState({ ...current, state: { ...current.state, mode } });
}
