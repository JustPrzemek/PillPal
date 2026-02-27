import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { ThemeContext } from '../context/ThemeContext';
import { LanguageContext } from '../context/LanguageContext';

export default function PillDetailsScreen({ route }) {
    const { colors, isDarkMode } = useContext(ThemeContext);
    const { t } = useContext(LanguageContext);
    const { pill } = route.params;

    // Przygotowanie danych dla kalendarza
    // react-native-calendars oczekuje obiektu markedDates: { '2024-02-24': { selected: true, selectedColor: 'green' } }
    const markedDates = {};
    if (pill.history && Array.isArray(pill.history)) {
        pill.history.forEach(dateStr => {
            markedDates[dateStr] = {
                selected: true,
                selectedColor: pill.color || '#34C759',
            };
        });
    }

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.headerCard, { borderTopColor: pill.color, backgroundColor: colors.surface }]}>
                <Text style={[styles.pillName, { color: colors.text }]}>{pill.name}</Text>
                <Text style={[styles.pillTime, { color: colors.textSecondary }]}>{t('everydayAt')} {pill.time}</Text>

                <View style={styles.statsContainer}>
                    <View style={[styles.statBox, { backgroundColor: colors.background }]}>
                        <Text style={[styles.statValue, { color: colors.text }]}>🔥 {pill.streak || 0}</Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('currentStreak')}</Text>
                    </View>
                    <View style={[styles.statBox, { backgroundColor: colors.background }]}>
                        <Text style={[styles.statValue, { color: colors.text }]}>💊 {pill.history ? pill.history.length : 0}</Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('totalTaken')}</Text>
                    </View>
                </View>
            </View>

            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('historyLabel')}</Text>

            <View style={[styles.calendarContainer, { backgroundColor: colors.surface }]}>
                <Calendar
                    markedDates={markedDates}
                    theme={{
                        backgroundColor: colors.surface,
                        calendarBackground: colors.surface,
                        textSectionTitleColor: colors.textSecondary,
                        selectedDayBackgroundColor: pill.color || '#34C759',
                        selectedDayTextColor: '#ffffff',
                        todayTextColor: colors.primary,
                        dayTextColor: colors.text,
                        textDisabledColor: colors.border,
                        arrowColor: colors.primary,
                        monthTextColor: colors.text,
                        indicatorColor: colors.primary,
                        textDayFontWeight: '500',
                        textMonthFontWeight: 'bold',
                        textDayHeaderFontWeight: '600',
                        textDayFontSize: 16,
                        textMonthFontSize: 18,
                        textDayHeaderFontSize: 14
                    }}
                />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F2F7',
    },
    headerCard: {
        backgroundColor: 'white',
        margin: 20,
        padding: 20,
        borderRadius: 15,
        borderTopWidth: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        alignItems: 'center',
    },
    pillName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1C1C1E',
        marginBottom: 8,
    },
    pillTime: {
        fontSize: 16,
        color: '#8E8E93',
        marginBottom: 20,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        marginTop: 10,
    },
    statBox: {
        alignItems: 'center',
        backgroundColor: '#F2F2F7',
        padding: 10,
        borderRadius: 12,
        minWidth: 120,
    },
    statValue: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#1C1C1E',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#8E8E93',
        textTransform: 'uppercase',
        fontWeight: '600',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1C1C1E',
        marginHorizontal: 20,
        marginBottom: 10,
    },
    calendarContainer: {
        marginHorizontal: 20,
        marginBottom: 40,
        borderRadius: 15,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    }
});
