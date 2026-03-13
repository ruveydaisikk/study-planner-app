import { useSettings } from '@/context/SettingsContext';
import api from '@/services/api';
import { router } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator, Alert, KeyboardAvoidingView,
    Platform, ScrollView, StyleSheet, Text,
    TextInput, TouchableOpacity, View
} from 'react-native';

export default function ForgotPasswordScreen() {
    const { colors, t } = useSettings();
    const [step, setStep] = useState<'email' | 'code'>('email');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSendCode = async () => {
        if (!email) return Alert.alert(t('error'), t('emailRequired'));
        setLoading(true);
        try {
            await api.post('/auth/forgot-password', { email });
            Alert.alert('✅', t('codeSent'));
            setStep('code');
        } catch (err: any) {
            Alert.alert(t('error'), err?.response?.data?.message || t('sendFailed'));
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async () => {
        if (!code || !newPassword) return Alert.alert(t('error'), t('fillAllFields'));
        if (newPassword.length < 6) return Alert.alert(t('error'), t('passwordMinLength'));
        setLoading(true);
        try {
            await api.post('/auth/reset-password', { email, code, newPassword });
            Alert.alert('✅', t('passwordReset'));
            router.replace('/login' as any);
        } catch (err: any) {
            Alert.alert(t('error'), err?.response?.data?.message || t('resetFailed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: colors.background }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={styles.backText}>{t('back')}</Text>
                </TouchableOpacity>

                <Text style={styles.emoji}>🔐</Text>
                <Text style={[styles.title, { color: colors.primary }]}>{t('forgotPassword')}</Text>

                {step === 'email' ? (
                    <>
                        <Text style={[styles.subtitle, { color: colors.subText }]}>
                            {t('forgotPasswordSubtitle')}
                        </Text>
                        <TextInput
                            style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                            placeholder="E-posta"
                            placeholderTextColor="#999"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        <TouchableOpacity style={styles.button} onPress={handleSendCode} disabled={loading}>
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('sendCode')}</Text>}
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <Text style={[styles.subtitle, { color: colors.subText }]}>
                            <Text style={{ color: colors.primary, fontWeight: 'bold' }}>{email}</Text> {t('enterCode')}
                        </Text>
                        <TextInput
                            style={[styles.input, styles.codeInput, { borderColor: colors.border, color: colors.text }]}
                            placeholder={t('sixDigitCode')}
                            placeholderTextColor="#999"
                            value={code}
                            onChangeText={setCode}
                            keyboardType="numeric"
                            maxLength={6}
                        />
                        <View style={[styles.passwordContainer, { borderColor: colors.border }]}>
                            <TextInput
                                style={[styles.passwordInput, { color: colors.text }]}
                                placeholder={t('newPassword')}
                                placeholderTextColor="#999"
                                value={newPassword}
                                onChangeText={setNewPassword}
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                                <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.button} onPress={handleResetPassword} disabled={loading}>
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('resetPassword')}</Text>}
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleSendCode} style={styles.resendBtn}>
                            <Text style={[styles.resendText, { color: colors.primary }]}>{t('resendCode')}</Text>
                        </TouchableOpacity>
                    </>
                )}
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flexGrow: 1, padding: 24, paddingTop: 60 },
    backBtn: { marginBottom: 20 },
    backText: { color: '#6C63FF', fontSize: 16 },
    emoji: { fontSize: 60, textAlign: 'center', marginBottom: 16 },
    title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 12 },
    subtitle: { fontSize: 15, textAlign: 'center', marginBottom: 24, lineHeight: 22 },
    input: {
        borderWidth: 1.5, borderRadius: 12,
        padding: 14, marginBottom: 14, fontSize: 16,
    },
    codeInput: { textAlign: 'center', fontSize: 24, fontWeight: 'bold', letterSpacing: 8 },
    passwordContainer: {
        flexDirection: 'row', alignItems: 'center',
        borderWidth: 1.5, borderRadius: 12, marginBottom: 14,
    },
    passwordInput: { flex: 1, padding: 14, fontSize: 16 },
    eyeBtn: { padding: 14 },
    eyeText: { fontSize: 20 },
    button: {
        backgroundColor: '#6C63FF', borderRadius: 12,
        padding: 16, alignItems: 'center', marginBottom: 12
    },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    resendBtn: { alignItems: 'center', padding: 8 },
    resendText: { fontSize: 14 },
});