import { type App, Modal, Setting } from 'obsidian';
import type { Texts } from './texts';

/** Asks whether to edit a locked page anyway. */
export class ConfirmModal extends Modal {
    constructor(
        app: App,
        private readonly t: Texts,
        private readonly name: string,
        private readonly edit: () => void,
    ) {
        super(app);
    }

    onOpen(): void {
        const { t } = this;
        this.titleEl.setText(t.title);
        this.contentEl.createEl('p', { text: t.use(this.name) });
        this.contentEl.createEl('p', { text: t.risk });
        new Setting(this.contentEl)
            .addButton((button) => button.setButtonText(t.cancel).onClick(() => this.close()))
            .addButton((button) =>
                button
                    .setButtonText(t.edit)
                    .setWarning()
                    .onClick(() => {
                        this.close();
                        this.edit();
                    }),
            );
    }

    onClose(): void {
        this.contentEl.empty();
    }
}
