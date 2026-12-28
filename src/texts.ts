import { getLanguage } from 'obsidian';

const en = {
    title: 'Locked page',
    use: (name: string) => `"${name}" is meant to be used as it is: there's normally nothing to write in it.`,
    risk: "You can edit it anyway, at your own risk. It locks again when you leave it.",
    cancel: 'Cancel',
    edit: 'Edit anyway',
    relock: 'Lock again',
    banner: '🔓 Page unlocked, at your own risk. It locks again when you leave it, or with the padlock at the top.',
    language: 'Language',
    languageInfo: 'Of the messages about locked pages.',
    automatic: "Obsidian's language",
    property: 'Property',
    propertyInfo: 'A note is locked when this property is a ticked checkbox.',
    hide: 'Hide properties',
    hideInfo: 'On a locked page, the properties at the top are not shown.',
};

export type Texts = typeof en;

const fr: Texts = {
    title: 'Page verrouillée',
    use: (name) => `« ${name} » s'utilise telle quelle : il n'y a normalement rien à y écrire.`,
    risk: 'Tu peux la modifier quand même, à tes risques et périls. Elle se reverrouillera quand tu la quitteras.',
    cancel: 'Annuler',
    edit: 'Modifier quand même',
    relock: 'Reverrouiller',
    banner: '🔓 Page déverrouillée, à tes risques et périls. Elle se reverrouille quand tu la quittes, ou avec le cadenas en haut.',
    language: 'Langue',
    languageInfo: 'Celle des messages sur les pages verrouillées.',
    automatic: "Langue d'Obsidian",
    property: 'Propriété',
    propertyInfo: 'Une note est verrouillée quand cette propriété est une case cochée.',
    hide: 'Masquer les propriétés',
    hideInfo: "Sur une page verrouillée, les propriétés du haut ne s'affichent pas.",
};

/** `auto`: Obsidian's language if it's French, English for any other. */
export type Language = 'auto' | 'en' | 'fr';

export const texts = (language: Language): Texts =>
    (language === 'auto' ? getLanguage() : language).startsWith('fr') ? fr : en;
