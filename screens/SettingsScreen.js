import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Modal, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../context/ThemeContext';
import { LanguageContext } from '../context/LanguageContext';
import { testLocalNotification } from '../services/NotificationService';

export default function SettingsScreen({ navigation }) {
    const { isDarkMode, toggleTheme, colors } = useContext(ThemeContext);
    const { language, changeLanguage, t } = useContext(LanguageContext);
    const [notifications, setNotifications] = useState(true);
    const [languageModalVisible, setLanguageModalVisible] = useState(false);

    const handleLanguageSelect = (code) => {
        changeLanguage(code);
        setLanguageModalVisible(false);
    };

    const getLanguageData = (code) => {
        switch (code) {
            case 'en': return { name: 'English', flag: '🇬🇧' };
            case 'de': return { name: 'Deutsch', flag: '🇩🇪' };
            case 'es': return { name: 'Español', flag: '🇪🇸' };
            case 'pl':
            default: return { name: 'Polski', flag: '🇵🇱' };
        }
    };

    return (
        <>
            <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.header}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>{t('settingsTitle')}</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('preferences')}</Text>

                    <View style={[styles.card, { backgroundColor: colors.surface }]}>
                        <View style={[styles.row, { backgroundColor: colors.surface }]}>
                            <View style={styles.rowLeft}>
                                <Ionicons name="moon" size={24} color={colors.primary} />
                                <Text style={[styles.rowText, { color: colors.text }]}>{t('darkMode')}</Text>
                            </View>
                            <Switch
                                value={isDarkMode}
                                onValueChange={toggleTheme}
                                trackColor={{ false: "#d3d3d3", true: "#34C759" }}
                            />
                        </View>
                        <View style={[styles.divider, { backgroundColor: colors.border }]} />
                        <View style={[styles.row, { backgroundColor: colors.surface }]}>
                            <View style={styles.rowLeft}>
                                <Ionicons name="notifications" size={24} color="#FF9500" />
                                <Text style={[styles.rowText, { color: colors.text }]}>{t('smartReset')}</Text>
                            </View>
                            <Switch
                                value={notifications}
                                onValueChange={setNotifications}
                                trackColor={{ false: "#d3d3d3", true: "#34C759" }}
                            />
                        </View>
                        <View style={[styles.divider, { backgroundColor: colors.border }]} />
                        <TouchableOpacity
                            style={[styles.row, { backgroundColor: colors.surface }]}
                            onPress={() => setLanguageModalVisible(true)}
                        >
                            <View style={styles.rowLeft}>
                                <Ionicons name="language" size={24} color="#AF52DE" />
                                <Text style={[styles.rowText, { color: colors.text }]}>{t('language')}</Text>
                            </View>
                            <View style={styles.rowRight}>
                                <Text style={[styles.subText, { color: colors.textSecondary }]}>{getLanguageData(language).flag} {getLanguageData(language).name}</Text>
                                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                            </View>
                        </TouchableOpacity>
                        <View style={[styles.divider, { backgroundColor: colors.border }]} />
                        <TouchableOpacity
                            style={[styles.row, { backgroundColor: colors.surface }]}
                            onPress={testLocalNotification}
                        >
                            <View style={styles.rowLeft}>
                                <Ionicons name="bug" size={24} color="#FF3B30" />
                                <Text style={[styles.rowText, { color: colors.text }]}>Test Powiadomienia (5 sek)</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('information')}</Text>
                    <View style={[styles.card, { backgroundColor: colors.surface }]}>
                        <TouchableOpacity
                            style={[styles.row, { backgroundColor: colors.surface }]}
                            onPress={() => navigation.navigate('About')}
                        >
                            <View style={styles.rowLeft}>
                                <Ionicons name="information-circle" size={24} color="#34C759" />
                                <Text style={[styles.rowText, { color: colors.text }]}>{t('aboutApp')}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                        <View style={[styles.divider, { backgroundColor: colors.border }]} />
                        <TouchableOpacity
                            style={[styles.row, { backgroundColor: colors.surface }]}
                            onPress={() => navigation.navigate('PrivacyPolicy')}
                        // Przykład linku zewnętrznego: onPress={() => Linking.openURL('https://whatsgo_odbro.github.io/PillPal-Privacy/')}
                        >
                            <View style={styles.rowLeft}>
                                <Ionicons name="shield-checkmark" size={24} color="#5AC8FA" />
                                <Text style={[styles.rowText, { color: colors.text }]}>{t('privacyPolicy')}</Text>
                            </View>
                            <Ionicons name="open-outline" size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>
                </View>

            </ScrollView>

            <Modal
                visible={languageModalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setLanguageModalVisible(false)}
            >
                <Pressable
                    style={styles.modalOverlay}
                    onPress={() => setLanguageModalVisible(false)}
                >
                    <Pressable style={[styles.modalContainer, { backgroundColor: colors.surface }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: colors.text }]}>{t('language')}</Text>
                            <TouchableOpacity onPress={() => setLanguageModalVisible(false)}>
                                <Ionicons name="close-circle" size={28} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        {['pl', 'en', 'de', 'es'].map((code) => (
                            <TouchableOpacity
                                key={code}
                                style={[
                                    styles.langOption,
                                    language === code ? { backgroundColor: colors.primary + '20', borderColor: colors.primary, borderWidth: 2 } : { borderColor: colors.border, borderWidth: 1 }
                                ]}
                                onPress={() => handleLanguageSelect(code)}
                            >
                                <View style={styles.langOptionLeft}>
                                    <Text style={styles.flagText}>{getLanguageData(code).flag}</Text>
                                    <Text style={[
                                        styles.langOptionText,
                                        { color: language === code ? colors.primary : colors.text },
                                        language === code && styles.langOptionTextSelected
                                    ]}>
                                        {getLanguageData(code).name}
                                    </Text>
                                </View>
                                {language === code && (
                                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                                )}
                            </TouchableOpacity>
                        ))}
                    </Pressable>
                </Pressable>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F2F7',
    },
    header: {
        padding: 20,
        paddingTop: 60,
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 34,
        fontWeight: 'bold',
        color: '#1C1C1E',
    },
    section: {
        marginBottom: 30,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: '#8E8E93',
        marginBottom: 8,
        marginLeft: 10,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 12,
        overflow: 'hidden',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: 'white',
    },
    rowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rowRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rowText: {
        fontSize: 17,
        color: '#1C1C1E',
        marginLeft: 15,
        fontWeight: '500',
    },
    subText: {
        fontSize: 17,
        color: '#8E8E93',
        marginRight: 10,
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: '#E5E5EA',
        marginLeft: 55, // zrównane z tekstem, pomijają ikonę
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        width: '85%',
        borderRadius: 24,
        padding: 24,
        alignItems: 'stretch',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 5,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    langOption: {
        flexDirection: 'row',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    langOptionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    flagText: {
        fontSize: 24,
        marginRight: 12,
    },
    langOptionText: {
        fontSize: 17,
        fontWeight: '500',
    },
    langOptionTextSelected: {
        fontWeight: 'bold',
    },
});
