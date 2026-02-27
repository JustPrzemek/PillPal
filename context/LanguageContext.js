import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translations } from '../locales/translations';

export const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState('pl'); // domyślnie polski
    const [translationsLoaded, setTranslationsLoaded] = useState(false);

    useEffect(() => {
        loadLanguage();
    }, []);

    const loadLanguage = async () => {
        try {
            const savedLanguage = await AsyncStorage.getItem('@language');
            if (savedLanguage !== null) {
                setLanguage(savedLanguage);
            }
        } catch (e) {
            console.error("Failed to load language", e);
        } finally {
            setTranslationsLoaded(true);
        }
    };

    const changeLanguage = async (newLang) => {
        try {
            setLanguage(newLang);
            await AsyncStorage.setItem('@language', newLang);
        } catch (e) {
            console.error("Failed to save language", e);
        }
    };

    const t = (key) => {
        return translations[language][key] || translations['en'][key] || key; // fallback do ang i zwrot klucza jesli brak
    };

    if (!translationsLoaded) {
        return null;
    }

    return (
        <LanguageContext.Provider value={{ language, changeLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};
