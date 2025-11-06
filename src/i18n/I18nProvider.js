import React, {createContext, useContext, useMemo, useState, useCallback} from 'react';
import {defaultLanguage, translations} from './translations';

const I18nContext = createContext({
    language: defaultLanguage,
    setLanguage: () => {},
    t: (key, params) => key
});

const interpolate = (template, params = {}) => {
    if (!template || typeof template !== 'string') {
        return template;
    }
    return template.replace(/\{\{(\w+?)\}\}/g, (_, token) =>
        Object.prototype.hasOwnProperty.call(params, token) ? String(params[token]) : ''
    );
};

const resolveTranslation = (lang, key) => {
    const byLang = translations[lang] || {};
    if (Object.prototype.hasOwnProperty.call(byLang, key)) {
        return byLang[key];
    }
    const fallback = translations[defaultLanguage] || {};
    return Object.prototype.hasOwnProperty.call(fallback, key) ? fallback[key] : key;
};

export function I18nProvider({children}) {
    const [language, setLanguage] = useState(defaultLanguage);

    const translate = useCallback(
        (key, params) => interpolate(resolveTranslation(language, key), params),
        [language]
    );

    const value = useMemo(
        () => ({
            language,
            setLanguage,
            t: translate
        }),
        [language, translate]
    );

    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useTranslation = () => useContext(I18nContext);
