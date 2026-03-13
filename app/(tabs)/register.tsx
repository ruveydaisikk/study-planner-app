import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
    ActivityIndicator, KeyboardAvoidingView, Platform,
    ScrollView, StyleSheet,
    Text, TextInput, TouchableOpacity, View
} from 'react-native';

export default function RegisterScreen() {
    const { register } = useAuth();
    const { t } = useSettings();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const emailRef = useRef<TextInput>(null);
    const passwordRef = useRef<TextInput>(null);
    const confirmPasswordRef = useRef<TextInput>(null);
    const scrollRef = useRef<ScrollView>(null);

    const handleRegister = async () => {
        if (!name || !email || !password || !confirmPassword) return setError(t('fillAllFields'));
        if (password.length < 6) return setError(t('passwordMinLength'));
        if (password !== confirmPassword) return setError(t('passwordsNotMatch'));
        setLoading(true);
        setError('');
        try {
            await register(name, email, password);
        } catch (err: any) {
            setError(err?.response?.data?.message || t('registerFailed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: '#fff' }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                ref={scrollRef}
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.emoji}>🎓</Text>
                <Text style={styles.title}>{t('createAccount')}</Text>
                <Text style={styles.subtitle}>{t('joinStudyPlanner')}</Text>

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <TextInput
                    style={styles.input}
                    placeholder={t('namePlaceholder')}
                    placeholderTextColor="#999"
                    value={name}
                    onChangeText={setName}
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
                    blurOnSubmit={false}
                />
                <TextInput
                    ref={emailRef}
                    style={styles.input}
                    placeholder={t('emailPlaceholder')}
                    placeholderTextColor="#999"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    blurOnSubmit={false}
                />

                <View style={styles.passwordContainer}>
                    <TextInput
                        ref={passwordRef}
                        style={styles.passwordInput}
                        placeholder={t('passwordPlaceholder')}
                        placeholderTextColor="#999"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        returnKeyType="next"
                        onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                        blurOnSubmit={false}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                        <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.passwordContainer}>
                    <TextInput
                        ref={confirmPasswordRef}
                        style={styles.passwordInput}
                        placeholder={t('confirmPasswordPlaceholder')}
                        placeholderTextColor="#999"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry={!showConfirmPassword}
                        returnKeyType="done"
                        onSubmitEditing={handleRegister}
                        onFocus={() => scrollRef.current?.scrollToEnd({ animated: true })}
                    />
                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeBtn}>
                        <Text style={styles.eyeText}>{showConfirmPassword ? '🙈' : '👁️'}</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('registerButton')}</Text>}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.push('/login' as any)} style={{ marginTop: 16 }}>
                    <Text style={styles.link}>{t('hasAccount')} <Text style={styles.linkBold}>{t('loginLink')}</Text></Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingBottom: 80 },
    emoji: { fontSize: 60, textAlign: 'center', marginBottom: 10 },
    title: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', color: '#6C63FF' },
    subtitle: { fontSize: 16, textAlign: 'center', color: '#888', marginBottom: 30 },
    input: {
        borderWidth: 1.5, borderColor: '#e0e0e0', borderRadius: 12,
        padding: 14, marginBottom: 14, fontSize: 16, color: '#333'
    },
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
        padding: 16, alignItems: 'center', marginBottom: 16
    },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    link: { textAlign: 'center', color: '#888', fontSize: 14 },
    linkBold: { color: '#6C63FF', fontWeight: 'bold' },
    error: { color: 'red', textAlign: 'center', marginBottom: 10 },
});
