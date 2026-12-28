import { type App, PluginSettingTab, Setting } from 'obsidian';
import type AskBeforeEditing from './main';
import { type Language, texts } from './texts';

export interface Settings {
    property: string;
    hideProperties: boolean;
    language: Language;
}

export const DEFAULTS: Settings = { property: 'locked', hideProperties: true, language: 'auto' };

/** The saved settings, with the default for whatever is missing or unusable. */
export function readSettings(saved: unknown): Settings {
    const { property, hideProperties, language } = (saved ?? {}) as Partial<Record<keyof Settings, unknown>>;
    return {
        property: (typeof property === 'string' && property.trim()) || DEFAULTS.property,
        hideProperties: typeof hideProperties === 'boolean' ? hideProperties : DEFAULTS.hideProperties,
        language: language === 'en' || language === 'fr' ? language : DEFAULTS.language,
    };
}

export class SettingsTab extends PluginSettingTab {
    constructor(
        app: App,
        private readonly plugin: AskBeforeEditing,
    ) {
        super(app, plugin);
    }

    display(): void {
        const { containerEl, plugin } = this;
        const t = texts(plugin.settings.language);
        containerEl.empty();
        new Setting(containerEl)
            .setName(t.property)
            .setDesc(t.propertyInfo)
            .addText((text) =>
                text
                    .setPlaceholder(DEFAULTS.property)
                    .setValue(plugin.settings.property)
                    .onChange((property) => plugin.change({ property })),
            );
        new Setting(containerEl)
            .setName(t.hide)
            .setDesc(t.hideInfo)
            .addToggle((toggle) =>
                toggle
                    .setValue(plugin.settings.hideProperties)
                    .onChange((hideProperties) => plugin.change({ hideProperties })),
            );
        new Setting(containerEl)
            .setName(t.language)
            .setDesc(t.languageInfo)
            .addDropdown((dropdown) =>
                dropdown
                    .addOptions({ auto: t.automatic, en: 'English', fr: 'Français' })
                    .setValue(plugin.settings.language)
                    .onChange(async (language) => {
                        await plugin.change({ language: language as Language });
                        this.display();
                    }),
            );
    }
}
