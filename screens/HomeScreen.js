import React, { useState, useEffect, useRef, useContext, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert, Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { ThemeContext } from '../context/ThemeContext';
import { LanguageContext } from '../context/LanguageContext';
import { rescheduleAllNotifications } from '../services/NotificationService';

export default function HomeScreen({ navigation }) {
    const { colors } = useContext(ThemeContext);
    const { t } = useContext(LanguageContext);
    const [pills, setPills] = useState([]);
    const cannonRef = useRef(null);
    const [confettiVisible, setConfettiVisible] = useState(false);

    const loadPills = async () => {
        try {
            const savedPills = await AsyncStorage.getItem('@pills');
            if (savedPills) {
                let parsed = JSON.parse(savedPills).map(p => ({
                    ...p,
                    streak: p.streak || 0,
                    lastTakenDate: p.lastTakenDate || null,
                    history: p.history || []
                }));

                // Codzienny reset: Jeśli dzisiejsza data nie równa się lastTakenDate i lek był wzięty,
                // zdejmujemy znacznik "taken".
                const todayStr = new Date().toISOString().split('T')[0];
                let changed = false;

                parsed = parsed.map(pill => {
                    if (pill.taken && pill.lastTakenDate !== todayStr) {
                        changed = true;
                        return { ...pill, taken: false };
                    }
                    return pill;
                });

                if (changed) {
                    await AsyncStorage.setItem('@pills', JSON.stringify(parsed));
                }

                setPills(parsed);
            }
        } catch (e) {
            console.error('Wystąpił błąd przy ładowaniu leków', e);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadPills();
        }, [])
    );

    useEffect(() => {
        // Odbuduj wszystkie przypomnienia, gdy tylko lista leków (np. dodanie/usunięcie/restart) ulegnie zmianie
        rescheduleAllNotifications(pills);
    }, [pills]);

    const toggleTaken = async (id) => {
        let justTaken = false;
        const todayStr = new Date().toISOString().split('T')[0];

        const updatedPills = pills.map(pill => {
            if (pill.id === id) {
                const isNowTaken = !pill.taken;
                if (isNowTaken) justTaken = true;

                let newStreak = pill.streak || 0;
                let newDate = pill.lastTakenDate || null;
                let newHistory = pill.history ? [...pill.history] : [];

                if (isNowTaken) {
                    if (pill.lastTakenDate !== todayStr) {
                        newStreak += 1;
                        newDate = todayStr;
                        if (!newHistory.includes(todayStr)) {
                            newHistory.push(todayStr);
                        }
                    }
                } else {
                    if (pill.lastTakenDate === todayStr) {
                        newStreak = Math.max(0, newStreak - 1);
                        newDate = null;
                        newHistory = newHistory.filter(date => date !== todayStr);
                    }
                    // If untaken and lastTakenDate was not today, don't change streak/date
                }

                return {
                    ...pill,
                    taken: isNowTaken,
                    streak: newStreak,
                    lastTakenDate: newDate,
                    history: newHistory
                };
            }
            return pill;
        });

        setPills(updatedPills);

        if (justTaken) {
            setConfettiVisible(true);
            setTimeout(() => setConfettiVisible(false), 2000); // Hide confetti after 2 seconds
        }

        try {
            await AsyncStorage.setItem('@pills', JSON.stringify(updatedPills));
        } catch (e) {
            console.error('Błąd zapisywania po kliknięciu', e);
        }
    };

    const deletePill = async (id) => {
        Alert.alert(
            t('deleteAlertTitle'),
            t('deleteAlertDesc'),
            [
                { text: t('cancel'), style: "cancel" },
                {
                    text: t('delete'),
                    style: "destructive",
                    onPress: async () => {
                        const updatedPills = pills.filter(pill => pill.id !== id);
                        setPills(updatedPills);
                        try {
                            await AsyncStorage.setItem('@pills', JSON.stringify(updatedPills));
                            await rescheduleAllNotifications(updatedPills);
                        } catch (e) {
                            console.error('Błąd usuwania', e);
                        }
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }) => (
        <View style={[styles.pillCard, { borderLeftColor: item.color, backgroundColor: colors.surface }]}>
            <TouchableOpacity
                style={[styles.pillInfo, { borderLeftColor: item.color }]}
                onPress={() => navigation.navigate('PillDetails', { pill: item })}
            >
                <View style={styles.pillHeader}>
                    <Text style={[styles.pillName, { color: colors.text }, item.taken && styles.pillNameTaken]}>{item.name}</Text>
                    <View style={styles.badgeWrapper}>
                        {item.streak > 0 && (
                            <Text style={styles.smallStreak}>🔥 {item.streak}</Text>
                        )}
                    </View>
                </View>
                <Text style={[styles.pillTime, { color: colors.textSecondary }]}>{item.time}</Text>
            </TouchableOpacity>

            <View style={styles.actionContainer}>
                <TouchableOpacity onPress={() => toggleTaken(item.id)} style={[styles.checkbox, item.taken && styles.checkboxTaken]}>
                    {item.taken && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => deletePill(item.id)}
                    style={{
                        padding: 5,
                        marginLeft: 15,
                        height: 30,
                        width: 30,
                        alignItems: 'center',
                    }}
                >
                    <Text style={{ fontSize: 16, color: colors.textSecondary }}>✕</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{t('headerHome')}</Text>
            </View>

            {confettiVisible && (
                <ConfettiCannon
                    count={50}
                    origin={{ x: -10, y: 0 }}
                    fadeOut={true}
                    fallSpeed={3000}
                />
            )}

            {pills.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{t('emptyA')}</Text>
                    <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>{t('emptyB')}</Text>
                </View>
            ) : (
                <FlatList
                    data={pills}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                />
            )}

            <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate('AddPill')}
            >
                <Text style={styles.addButtonText}>{t('addButton')}</Text>
            </TouchableOpacity>
            <ConfettiCannon
                count={100}
                origin={{ x: -10, y: 0 }}
                autoStart={false}
                ref={cannonRef}
                fadeOut={true}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F2F7',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingRight: 20,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        margin: 20,
        color: '#1C1C1E',
    },
    streakBadge: {
        backgroundColor: '#FF9500',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        shadowColor: '#FF9500',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    streakText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 50,
        fontSize: 16,
        color: '#8E8E93',
        fontStyle: 'italic',
    },
    listContainer: {
        paddingHorizontal: 20,
        paddingBottom: 150, // Zwiększone miejsce na przycisk dodawania i Bottom Tabs
    },
    pillCard: {
        flexDirection: 'row',
        backgroundColor: 'white',
        padding: 15,
        borderRadius: 15,
        marginBottom: 15,
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderLeftWidth: 6,
    },
    pillHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    badgeWrapper: {
        marginLeft: 8,
        backgroundColor: '#FFF0D4',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
    },
    smallStreak: {
        fontSize: 12,
        color: '#FF9500',
        fontWeight: 'bold',
    },
    pillInfo: {
        flex: 1,
    },
    pillName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1C1C1E',
        marginBottom: 4,
    },
    pillNameTaken: {
        textDecorationLine: 'line-through',
        color: '#8E8E93',
    },
    actionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    deleteButton: {
        padding: 5,
        marginLeft: 15,
    },
    deleteText: {
        color: '#FF3B30',
        fontSize: 22,
        fontWeight: 'bold',
    },
    pillTime: {
        fontSize: 14,
        color: '#8E8E93',
    },
    checkbox: {
        width: 30,
        height: 30,
        borderRadius: 15,
        borderWidth: 2,
        borderColor: '#C7C7CC',
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkboxTaken: {
        backgroundColor: '#34C759',
        borderColor: '#34C759',
    },
    checkmark: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    addButton: {
        position: 'absolute',
        bottom: 80, // Zmienione z 30 na 80, aby nie wchodziło pod Bottom Tabs
        left: 20,
        right: 20,
        backgroundColor: '#4a90e2',
        padding: 18,
        borderRadius: 30,
        alignItems: 'center',
        shadowColor: '#4a90e2',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    addButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
