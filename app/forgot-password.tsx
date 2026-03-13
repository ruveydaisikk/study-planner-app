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
    const { colors } = useSettings();
    const [step, setStep] = useState<'email' | 'code'>('email');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSendCode = async () => {
        if (!email) return Alert.alert('Hata', 'E-posta zorunlu');
        setLoading(true);
        try {
            await api.post('/auth/forgot-password', { email });
            Alert.alert('✅', 'Sıfırlama kodu e-postanıza gönderildi');
            setStep('code');
        } catch (err: any) {
            Alert.alert('Hata', err?.response?.data?.message || 'Gönderilemedi');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async () => {
        if (!code || !newPassword) return Alert.alert('Hata', 'Tüm alanları doldur');
        if (newPassword.length < 6) return Alert.alert('Hata', 'Şifre en az 6 karakter olmalı');
        setLoading(true);
        try {
            await api.post('/auth/reset-password', { email, code, newPassword });
            Alert.alert('✅', 'Şifre başarıyla sıfırlandı');
            router.replace('/login' as any);
        } catch (err: any) {
            Alert.alert('Hata', err?.response?.data?.message || 'Sıfırlanamadı');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: '#fff' }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={styles.backText}>← Geri</Text>
                </TouchableOpacity>

                <Text style={styles.emoji}>🔐</Text>
                <Text style={styles.title}>Şifremi Unuttum</Text>

                {step === 'email' ? (
                    <>
                        <Text style={styles.subtitle}>
                            Kayıtlı e-posta adresinizi girin, size sıfırlama kodu gönderelim.
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholder="E-posta adresiniz"
                            placeholderTextColor="#999"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        <TouchableOpacity style={styles.button} onPress={handleSendCode} disabled={loading}>
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>📧 Kod Gönder</Text>}
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <Text style={styles.subtitle}>
                            <Text style={{ color: '#6C63FF', fontWeight: 'bold' }}>{email}</Text> adresine gönderilen 6 haneli kodu girin.
                        </Text>
                        <TextInput
                            style={[styles.input, styles.codeInput]}
                            placeholder="6 haneli kod"
                            placeholderTextColor="#999"
                            value={code}
                            onChangeText={setCode}
                            keyboardType="numeric"
                            maxLength={6}
                        />
                        <View style={styles.passwordContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="Yeni şifre"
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
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>🔑 Şifreyi Sıfırla</Text>}
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleSendCode} style={styles.resendBtn}>
                            <Text style={styles.resendText}>Kodu tekrar gönder</Text>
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
    title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', color: '#6C63FF', marginBottom: 12 },
    subtitle: { fontSize: 15, color: '#888', textAlign: 'center', marginBottom: 24, lineHeight: 22 },
    input: {
        borderWidth: 1.5, borderColor: '#e0e0e0', borderRadius: 12,
        padding: 14, marginBottom: 14, fontSize: 16, color: '#333'
    },
    codeInput: { textAlign: 'center', fontSize: 24, fontWeight: 'bold', letterSpacing: 8 },
    passwordContainer: {
        flexDirection: 'row', alignItems: 'center',
        borderWidth: 1.5, borderColor: '#e0e0e0', borderRadius: 12,
        marginBottom: 14,
    },
    passwordInput: { flex: 1, padding: 14, fontSize: 16, color: '#333' },
    eyeBtn: { padding: 14 },
    eyeText: { fontSize: 20 },
    button: {
        backgroundColor: '#6C63FF', borderRadius: 12,
        padding: 16, alignItems: 'center', marginBottom: 12
    },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    resendBtn: { alignItems: 'center', padding: 8 },
    resendText: { color: '#6C63FF', fontSize: 14 },
});