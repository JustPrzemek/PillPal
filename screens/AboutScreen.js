import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';
import { LanguageContext } from '../context/LanguageContext';

export default function AboutScreen() {
    const { colors } = useContext(ThemeContext);
    const { t } = useContext(LanguageContext);

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.content}>
                <View style={[styles.iconPlaceholder, { backgroundColor: colors.surface, shadowColor: colors.text }]}>
                    <Text style={styles.iconText}>💊</Text>
                </View>
                <Text style={[styles.appName, { color: colors.text }]}>PillPal</Text>
                <Text style={[styles.version, { color: colors.textSecondary }]}>{t('version')}</Text>

                <View style={[styles.card, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.description, { color: colors.text }]}>
                        {t('aboutDesc')}
                    </Text>
                </View>

                <View style={styles.footer}>
                    <Text style={[styles.footerText, { color: colors.textSecondary }]}>{t('madeWith')}</Text>
                    <Text style={[styles.footerText, { color: colors.textSecondary }]}>{t('stayHealthy')}</Text>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F2F7',
    },
    content: {
        alignItems: 'center',
        padding: 20,
        paddingTop: 50,
    },
    iconPlaceholder: {
        width: 100,
        height: 100,
        backgroundColor: 'white',
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        marginBottom: 20,
    },
    iconText: {
        fontSize: 50,
    },
    appName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1C1C1E',
        marginBottom: 5,
    },
    version: {
        fontSize: 16,
        color: '#8E8E93',
        marginBottom: 30,
    },
    card: {
        backgroundColor: 'white',
        padding: 25,
        borderRadius: 15,
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    description: {
        fontSize: 16,
        color: '#3A3A3C',
        lineHeight: 24,
        textAlign: 'center',
    },
    footer: {
        marginTop: 50,
        alignItems: 'center',
    },
    footerText: {
        color: '#C7C7CC',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
    }
});
