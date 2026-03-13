import { useSettings } from '@/context/SettingsContext';
import api from '@/services/api';
import { router } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator, Alert, KeyboardAvoidingView,
    Platform, ScrollView, StyleSheet, Text,
    TextInput, TouchableOpacity, View
} from 'react-native';

export default function FeedbackScreen() {
    const { colors, t } = useSettings();
    const [type, setType] = useState<'suggestion' | 'complaint' | 'comment'>('comment');
    const [message, setMessage] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!message) return Alert.alert(t('error'), t('feedbackMessage').replace(' *', '') + ' zorunlu');
        setLoading(true);
        try {
            const res = await api.post('/feedback', { type, message, email });
            Alert.alert('✅', t('feedbackSuccess'));
            setMessage('');
            setEmail('');
            router.back();
        } catch (err: any) {
            Alert.alert(t('error'), t('feedbackFailed'));
        } finally {
            setLoading(false);
        }
    };

    const types = [
        { key: 'comment', label: t('comment') },
        { key: 'suggestion', label: t('suggestion') },
        { key: 'complaint', label: t('complaint') },
    ];

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
                {/* Header */}
                <View style={[styles.header, { backgroundColor: colors.header }]}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Text style={styles.backBtn}>{t('back')}</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{t('feedback')}</Text>
                    <View style={{ width: 60 }} />
                </View>

                <View style={styles.content}>
                    <Text style={[styles.desc, { color: colors.subText }]}>
                        {t('feedbackDesc')}
                    </Text>

                    {/* Tür Seçimi */}
                    <Text style={[styles.label, { color: colors.text }]}>{t('feedbackType')}</Text>
                    <View style={styles.typeRow}>
                        {types.map((item) => (
                            <TouchableOpacity
                                key={item.key}
                                style={[styles.typeBtn, type === item.key && styles.typeBtnActive]}
                                onPress={() => setType(item.key as any)}
                            >
                                <Text style={[styles.typeText, type === item.key && styles.typeTextActive]}>
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Mesaj */}
                    <Text style={[styles.label, { color: colors.text }]}>{t('feedbackMessage')}</Text>
                    <TextInput
                        style={[styles.input, styles.textArea, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
                        placeholder={t('feedbackMessagePlaceholder')}
                        placeholderTextColor="#999"
                        value={message}
                        onChangeText={setMessage}
                        multiline
                        numberOfLines={5}
                    />

                    {/* E-posta */}
                    <Text style={[styles.label, { color: colors.text }]}>{t('feedbackEmail')}</Text>
                    <TextInput
                        style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
                        placeholder={t('feedbackEmailPlaceholder')}
                        placeholderTextColor="#999"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
                        {loading
                            ? <ActivityIndicator color="#fff" />
                            : <Text style={styles.buttonText}>{t('feedbackSend')}</Text>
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
    content: { padding: 20 },
    desc: { fontSize: 14, marginBottom: 20, lineHeight: 20 },
    label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginTop: 16 },
    typeRow: { flexDirection: 'row', gap: 8 },
    typeBtn: {
        flex: 1, padding: 10, borderRadius: 10, borderWidth: 1.5,
        borderColor: '#e0e0e0', alignItems: 'center'
    },
    typeBtnActive: { backgroundColor: '#6C63FF', borderColor: '#6C63FF' },
    typeText: { color: '#666', fontSize: 12, fontWeight: 'bold' },
    typeTextActive: { color: '#fff' },
    input: {
        borderWidth: 1.5, borderRadius: 12,
        padding: 14, fontSize: 16,
    },
    textArea: { height: 120, textAlignVertical: 'top' },
    button: {
        backgroundColor: '#6C63FF', borderRadius: 12,
        padding: 16, alignItems: 'center', marginTop: 24
    },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});