import { Plugin } from 'obsidian';
import { ConfirmModal } from './confirm';
import { Panes } from './panes';
import { DEFAULTS, readSettings, type Settings, SettingsTab } from './settings';
import { texts } from './texts';

export default class AskBeforeEditing extends Plugin {
    settings: Settings = DEFAULTS;
    private panes!: Panes;

    async onload(): Promise<void> {
        this.settings = readSettings(await this.loadData());
        this.panes = new Panes(
            this.app,
            () => this.settings,
            (name, edit) => new ConfirmModal(this.app, texts(this.settings.language), name, edit).open(),
        );
        this.addSettingTab(new SettingsTab(this.app, this));

        const { workspace, metadataCache } = this.app;
        const checkAll = () => this.panes.checkAll();
        this.registerEvent(workspace.on('file-open', checkAll));
        this.registerEvent(workspace.on('active-leaf-change', checkAll));
        this.registerEvent(workspace.on('layout-change', checkAll));
        this.registerEvent(metadataCache.on('changed', (note) => this.panes.checkNote(note)));
        workspace.onLayoutReady(checkAll);
        this.register(() => this.panes.clear());
    }

    /** The settings file was changed by another device. */
    async onExternalSettingsChange(): Promise<void> {
        this.settings = readSettings(await this.loadData());
        this.panes.checkAll();
    }

    async change(changes: Partial<Settings>): Promise<void> {
        this.settings = readSettings({ ...this.settings, ...changes });
        this.panes.checkAll();
        await this.saveData(this.settings);
    }
}
