import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { ThemeContext } from '../context/ThemeContext';
import { LanguageContext } from '../context/LanguageContext';
import { useContext } from 'react';
import { rescheduleAllNotifications } from '../services/NotificationService';

const DAYS = [
    { label: 'Pn', value: 2 },
    { label: 'Wt', value: 3 },
    { label: 'Śr', value: 4 },
    { label: 'Cz', value: 5 },
    { label: 'Pt', value: 6 },
    { label: 'Sb', value: 7 },
    { label: 'Nd', value: 1 },
];

export default function AddPillScreen({ navigation }) {
    const { colors, isDarkMode } = useContext(ThemeContext);
    const { t } = useContext(LanguageContext);
    const [name, setName] = useState('');

    // Zamiast obiektu Date trzymamy wprost wybrane godziny i minuty jako tekst
    const [selectedHour, setSelectedHour] = useState('08');
    const [selectedMinute, setSelectedMinute] = useState('00');

    const [selectedDays, setSelectedDays] = useState([1, 2, 3, 4, 5, 6, 7]); // Domyślnie codziennie

    // Generowanie tablic 00-23 dla godzin i 00-59 dla minut
    const hoursArray = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
    const minutesArray = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

    const toggleDay = (dayValue) => {
        if (selectedDays.includes(dayValue)) {
            // Zapobiegaj odznaczeniu wszystkich dni
            if (selectedDays.length > 1) {
                setSelectedDays(selectedDays.filter(d => d !== dayValue));
            } else {
                Alert.alert(t('errorDayText'), t('errorDayDesc'));
            }
        } else {
            setSelectedDays([...selectedDays, dayValue]);
        }
    };

    const setEveryday = () => {
        setSelectedDays([1, 2, 3, 4, 5, 6, 7]);
    };

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert(t('errorNameText'), t('errorNameDesc'));
            return;
        }

        try {
            const formattedTime = `${selectedHour}:${selectedMinute}`;

            const newPill = {
                id: Date.now().toString(),
                name,
                time: formattedTime,
                taken: false,
                color: '#34C759',
                days: selectedDays,
            };

            const existing = await AsyncStorage.getItem('@pills');
            const pills = existing ? JSON.parse(existing) : [];
            pills.push(newPill);
            await AsyncStorage.setItem('@pills', JSON.stringify(pills));
            await rescheduleAllNotifications(pills);

            navigation.goBack();
        } catch (e) {
            Alert.alert(t('errorSaveText'), t('errorSaveDesc'));
            console.error(e);
        }
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView style={styles.form}>
                <Text style={[styles.label, { color: colors.text }]}>{t('pillNameLabel')}</Text>
                <TextInput
                    style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                    placeholder={t('pillNamePlaceholder')}
                    placeholderTextColor={colors.textSecondary}
                    value={name}
                    onChangeText={setName}
                />

                <Text style={[styles.label, { color: colors.text }]}>{t('pillTimeLabel')}</Text>

                <View style={styles.timePickerContainer}>
                    <View style={styles.pickerWrapper}>
                        <Text style={[styles.pickerLabel, { color: colors.textSecondary }]}>{t('hourLabel')}</Text>
                        <View style={[styles.pickerBackground, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <Picker
                                selectedValue={selectedHour}
                                style={[styles.picker, { color: colors.text }]}
                                dropdownIconColor={colors.text}
                                onValueChange={(itemValue) => setSelectedHour(itemValue)}
                            >
                                {hoursArray.map(h => (
                                    <Picker.Item key={`h-${h}`} label={h} value={h} />
                                ))}
                            </Picker>
                        </View>
                    </View>

                    <Text style={[styles.timeColon, { color: colors.text }]}>:</Text>

                    <View style={styles.pickerWrapper}>
                        <Text style={[styles.pickerLabel, { color: colors.textSecondary }]}>{t('minuteLabel')}</Text>
                        <View style={[styles.pickerBackground, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <Picker
                                selectedValue={selectedMinute}
                                style={[styles.picker, { color: colors.text }]}
                                dropdownIconColor={colors.text}
                                onValueChange={(itemValue) => setSelectedMinute(itemValue)}
                            >
                                {minutesArray.map(m => (
                                    <Picker.Item key={`m-${m}`} label={m} value={m} color={isDarkMode ? 'white' : 'black'} />
                                ))}
                            </Picker>
                        </View>
                    </View>
                </View>

                <View style={styles.daysHeader}>
                    <Text style={[styles.label, { color: colors.text }]}>{t('daysLabel')}</Text>
                    <TouchableOpacity onPress={setEveryday}>
                        <Text style={[styles.everydayText, { color: colors.primary }]}>{t('selectAll')}</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.daysContainer}>
                    {DAYS.map((day) => {
                        const isSelected = selectedDays.includes(day.value);
                        return (
                            <TouchableOpacity
                                key={day.value}
                                style={[
                                    styles.dayCircle,
                                    { backgroundColor: isSelected ? colors.primary : colors.surface, borderColor: colors.border }
                                ]}
                                onPress={() => toggleDay(day.value)}
                            >
                                <Text style={[
                                    styles.dayText,
                                    { color: isSelected ? 'white' : colors.textSecondary }
                                ]}>
                                    {day.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

            </ScrollView>

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>{t('savePill')}</Text>
            </TouchableOpacity>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F2F7',
    },
    form: {
        flex: 1,
        padding: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1C1C1E',
        marginBottom: 8,
        marginTop: 16,
    },
    input: {
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 12,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#E5E5EA',
    },
    timePickerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 10,
    },
    pickerWrapper: {
        flex: 1,
        alignItems: 'center',
    },
    pickerLabel: {
        fontSize: 14,
        color: '#8E8E93',
        marginBottom: 5,
    },
    pickerBackground: {
        backgroundColor: 'white',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E5EA',
        width: '100%',
        overflow: 'hidden',
    },
    picker: {
        width: '100%',
        height: 50,
        backgroundColor: 'transparent',
    },
    timeColon: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#1C1C1E',
        marginHorizontal: 15,
        marginTop: 20, // offset for the labels above pickers
    },
    daysHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 16,
        marginBottom: 8,
    },
    everydayText: {
        color: '#4a90e2',
        fontWeight: '600',
        marginBottom: 8,
    },
    daysContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    dayCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
    },
    dayText: {
        fontSize: 14,
        fontWeight: '600',
    },
    saveButton: {
        backgroundColor: '#34C759',
        margin: 20,
        marginBottom: 40,
        padding: 18,
        borderRadius: 30,
        alignItems: 'center',
        shadowColor: '#34C759',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    saveButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
