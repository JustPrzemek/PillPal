import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const systemColorScheme = useColorScheme();
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [themeLoaded, setThemeLoaded] = useState(false);

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem('@dark_mode');
            if (savedTheme !== null) {
                setIsDarkMode(JSON.parse(savedTheme));
            } else {
                // Jeżeli użytkownik nie zapisał preferencji, użyj systemowej
                setIsDarkMode(systemColorScheme === 'dark');
            }
        } catch (e) {
            console.error("Failed to load theme", e);
        } finally {
            setThemeLoaded(true);
        }
    };

    const toggleTheme = async (newValue) => {
        try {
            setIsDarkMode(newValue);
            await AsyncStorage.setItem('@dark_mode', JSON.stringify(newValue));
        } catch (e) {
            console.error("Failed to save theme", e);
        }
    };

    // Definiowanie palety kolorów dla obu motywów
    const colors = {
        background: isDarkMode ? '#121212' : '#F2F2F7',
        surface: isDarkMode ? '#1E1E1E' : '#FFFFFF',
        text: isDarkMode ? '#FFFFFF' : '#1C1C1E',
        textSecondary: isDarkMode ? '#A0A0A5' : '#8E8E93',
        primary: '#4a90e2',
        border: isDarkMode ? '#333333' : '#E5E5EA',
        tabBar: isDarkMode ? '#1A1A1A' : '#FFFFFF',
        tabBarInactive: isDarkMode ? '#555555' : 'gray',
    };

    if (!themeLoaded) {
        return null; // Zapobiega miganiu jasnego motywu podczas ładowania
    }

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleTheme, colors }}>
            {children}
        </ThemeContext.Provider>
    );
};
