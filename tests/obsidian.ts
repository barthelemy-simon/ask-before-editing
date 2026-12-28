/** Just enough of Obsidian for the tests: panes, their classes and their header buttons. */
export class FakeElement {
    classes = new Set<string>();
    properties = new Map<string, string>();
    icon = '';
    isConnected = true;
    removed = false;
    onClick: () => unknown = () => undefined;
    classList = {
        toggle: (name: string, on: boolean) => void (on ? this.classes.add(name) : this.classes.delete(name)),
        remove: (...names: string[]) => names.forEach((name) => this.classes.delete(name)),
    };
    style = {
        setProperty: (name: string, value: string) => void this.properties.set(name, value),
        removeProperty: (name: string) => void this.properties.delete(name),
    };
    querySelector = (selector: string) => (selector === `.${this.icon}` ? this : null);
    remove = () => void (this.removed = true);
}

export class MarkdownView {
    file: { basename: string } | null = null;
    mode = 'preview';
    containerEl = new FakeElement();
    modeButtonEl: FakeElement | null = new FakeElement();
    actions: FakeElement[] = [];
    getMode = () => this.mode;
    addAction(icon: string, _title: string, onClick: () => unknown) {
        const button = Object.assign(new FakeElement(), { icon, onClick });
        this.actions.push(button);
        return button;
    }
}

export const setIcon = (element: FakeElement, icon: string) => void (element.icon = icon);

let language = 'en';
export const getLanguage = () => language;
export const setLanguage = (value: string) => void (language = value);

export class Modal {}
export class Plugin {}
export class PluginSettingTab {}
export class Setting {}
