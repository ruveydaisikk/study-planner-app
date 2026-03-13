import { useSettings } from '@/context/SettingsContext';
import api from '@/services/api';
import { router } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform, ScrollView,
    StyleSheet,
    Text, TextInput, TouchableOpacity,
    View
} from 'react-native';

export default function AddTaskScreen() {
    const { t, colors } = useSettings();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [reminderTime, setReminderTime] = useState('');
    const [duration, setDuration] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAdd = async () => {
        if (!title) return Alert.alert(t('error'), t('titleRequired'));

        if (dueDate) {
            const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
            if (!dateRegex.test(dueDate)) return Alert.alert(t('error'), 'Tarih formatı yanlış! Örn: 2026-03-15');
            const date = new Date(dueDate);
            if (isNaN(date.getTime())) return Alert.alert(t('error'), 'Geçersiz tarih!');
            const year = parseInt(dueDate.slice(0, 4));
            const month = parseInt(dueDate.slice(5, 7));
            const day = parseInt(dueDate.slice(8, 10));
            if (month < 1 || month > 12) return Alert.alert(t('error'), 'Ay 1-12 arasında olmalı!');
            if (day < 1 || day > 31) return Alert.alert(t('error'), 'Gün 1-31 arasında olmalı!');
            if (year < 2020 || year > 2100) return Alert.alert(t('error'), 'Geçerli bir yıl gir!');
        }

        if (reminderTime) {
            const timeRegex = /^([01]?[0-9]|2[0-3])[:.][0-5][0-9]$/;
            if (!timeRegex.test(reminderTime)) return Alert.alert(t('error'), 'Saat formatı yanlış! Örn: 19:00 veya 19.00');
        }

        if (duration) {
            const dur = parseInt(duration);
            if (isNaN(dur) || dur <= 0) return Alert.alert(t('error'), 'Süre pozitif bir sayı olmalı!');
            if (dur > 1440) return Alert.alert(t('error'), 'Süre 1440 dakikadan fazla olamaz!');
        }

        setLoading(true);
        try {
            await api.post('/tasks', {
                title,
                description,
                dueDate: dueDate || undefined,
                reminderTime: reminderTime || undefined,
                duration: duration ? parseInt(duration) : 0,
            });
            router.back();
        } catch (err: any) {
            Alert.alert(t('error'), t('taskAddFailed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={[styles.header, { backgroundColor: colors.header }]}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Text style={styles.backBtn}>{t('back')}</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{t('newTask')}</Text>
                    <View style={{ width: 60 }} />
                </View>

                <View style={styles.form}>
                    <Text style={[styles.label, { color: colors.subText }]}>{t('taskTitle')}</Text>
                    <TextInput
                        style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
                        placeholder={t('taskTitlePlaceholder')}
                        placeholderTextColor="#999"
                        value={title}
                        onChangeText={setTitle}
                    />

                    <Text style={[styles.label, { color: colors.subText }]}>{t('description')}</Text>
                    <TextInput
                        style={[styles.input, styles.textArea, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
                        placeholder={t('descriptionPlaceholder')}
                        placeholderTextColor="#999"
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        numberOfLines={3}
                    />

                    <Text style={[styles.label, { color: colors.subText }]}>{t('dueDate')}</Text>
                    <TextInput
                        style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
                        placeholder={t('dueDatePlaceholder')}
                        placeholderTextColor="#999"
                        value={dueDate}
                        onChangeText={(text) => {
                            const cleaned = text.replace(/[^0-9]/g, '');
                            let formatted = cleaned;
                            if (cleaned.length >= 5) {
                                formatted = cleaned.slice(0, 4) + '-' + cleaned.slice(4);
                            }
                            if (cleaned.length >= 7) {
                                formatted = cleaned.slice(0, 4) + '-' + cleaned.slice(4, 6) + '-' + cleaned.slice(6, 8);
                            }
                            setDueDate(formatted);
                        }}
                        keyboardType="numeric"
                        maxLength={10}
                    />

                    <Text style={[styles.label, { color: colors.subText }]}>{t('reminder')}</Text>
                    <TextInput
                        style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
                        placeholder={t('reminderPlaceholder')}
                        placeholderTextColor="#999"
                        value={reminderTime}
                        onChangeText={setReminderTime}
                    />

                    <Text style={[styles.label, { color: colors.subText }]}>{t('duration')}</Text>
                    <TextInput
                        style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
                        placeholder={t('durationPlaceholder')}
                        placeholderTextColor="#999"
                        value={duration}
                        onChangeText={setDuration}
                        keyboardType="numeric"
                    />

                    <TouchableOpacity style={styles.button} onPress={handleAdd} disabled={loading}>
                        {loading
                            ? <ActivityIndicator color="#fff" />
                            : <Text style={styles.buttonText}>{t('addTask')}</Text>
                        }
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        padding: 20, paddingTop: 60,
    },
    backBtn: { color: '#fff', fontSize: 16 },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
    form: { padding: 20 },
    label: { fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 12 },
    input: {
        borderWidth: 1.5, borderRadius: 12,
        padding: 14, fontSize: 16,
    },
    textArea: { height: 90, textAlignVertical: 'top' },
    button: {
        backgroundColor: '#6C63FF', borderRadius: 12,
        padding: 16, alignItems: 'center', marginTop: 30
    },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});