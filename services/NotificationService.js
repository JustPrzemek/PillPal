import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform, Alert, Linking } from 'react-native';

// Konfiguracja domyślnego zachowania powiadomień, gdy aplikacja jest OTWARTA (w foreground)
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

// Funkcja prosząca o uprawnienia (uruchamiana najlepiej przy starcie apki lub w Settings)
export async function registerForPushNotificationsAsync() {
    let token;
    try {
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });
        }

        if (Device.isDevice) {
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;

            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }

            if (finalStatus !== 'granted') {
                Alert.alert(
                    "Brak uprawnień",
                    "Aplikacja PillPal potrzebuje uprawnień do powiadomień, aby przypominać o lekach. Czy chcesz je włączyć w ustawieniach systemu?",
                    [
                        { text: "Anuluj", style: "cancel" },
                        { text: "Ustawienia", onPress: () => Linking.openSettings() }
                    ]
                );
                return;
            }

            // Nie potrzebujemy Remote Tokena (Firebase) dla powiadomień lokalnych!
        }
        return true;
    } catch (e) {
        Alert.alert("Błąd rejestracji Push", String(e));
    }
}

// Funkcja przebudowująca wszystkie przypomnienia dla wszystkich leków na nowo
// Odpalamy ją zawsze, gdy lista leków się zmieni (np. dodanie/usunięcie/edycja leku)
export async function rescheduleAllNotifications(pills) {
    try {
        await Notifications.cancelAllScheduledNotificationsAsync();

        for (const pill of pills) {
            const [hourStr, minuteStr] = pill.time.split(':');
            const hour = parseInt(hourStr, 10);
            const minute = parseInt(minuteStr, 10);

            if (pill.days && pill.days.length > 0) {
                for (const day of pill.days) {
                    const trigger = Platform.OS === 'ios' ? {
                        type: 'calendar',
                        weekday: day,
                        hour: hour,
                        minute: minute,
                        repeats: true,
                    } : {
                        type: 'weekly',
                        weekday: day,
                        hour: hour,
                        minute: minute,
                        channelId: 'default',
                    };

                    await Notifications.scheduleNotificationAsync({
                        content: {
                            title: "Czas na lekarstwo! 💊",
                            body: `Przypominam o zażyciu leku: ${pill.name}.`,
                            sound: true,
                            data: { pillId: pill.id },
                        },
                        trigger,
                    });
                }
            }
        }
    } catch (e) {
        Alert.alert("Błąd układania harmonogramu", String(e));
    }
}

export async function testLocalNotification() {
    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "Test Powiadomienia 🛠️",
                body: "Jeśli to czytasz, powiadomienia na Twoim telefonie działają prawidłowo!",
                sound: true,
            },
            trigger: {
                type: 'timeInterval',
                seconds: 5,
            },
        });
        Alert.alert("Zaplanowano", "Wyjdź teraz do ekranu głównego telefonu. Powiadomienie przyjdzie za 5 sekund.");
    } catch (e) {
        Alert.alert("Błąd testu", String(e));
    }
}
