import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import api from '@/services/api';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator, Alert, KeyboardAvoidingView,
    Platform, ScrollView, StyleSheet, Text, TextInput,
    TouchableOpacity, View
} from 'react-native';

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const { t, colors } = useSettings();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        if (user) {
            setName(user.name);
            setEmail(user.email);
        }
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await api.get('/tasks/stats');
            setStats(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdate = async () => {
        if (!name || !email) return Alert.alert(t('error'), t('titleRequired'));
        setLoading(true);
        try {
            await api.put('/auth/profile', { name, email });
            Alert.alert('✅', t('updateSuccess'));
        } catch (err: any) {
            Alert.alert(t('error'), t('updateFailed'));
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
                    <Text style={styles.headerTitle}>{t('profile')}</Text>
                    <View style={{ width: 60 }} />
                </View>

                <View style={[styles.avatarContainer, { backgroundColor: colors.header }]}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {name ? name.charAt(0).toUpperCase() : '?'}
                        </Text>
                    </View>
                    <Text style={styles.avatarName}>{name}</Text>
                    <Text style={styles.avatarEmail}>{email}</Text>
                </View>

                <View style={[styles.form, { backgroundColor: colors.card }]}>
                    <Text style={[styles.formTitle, { color: colors.text }]}>{t('editProfile')}</Text>

                    <Text style={[styles.label, { color: colors.subText }]}>{t('name')}</Text>
                    <TextInput
                        style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                        value={name}
                        onChangeText={setName}
                        placeholder={t('name')}
                        placeholderTextColor="#999"
                    />

                    <Text style={[styles.label, { color: colors.subText }]}>{t('email')}</Text>
                    <TextInput
                        style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                        value={email}
                        onChangeText={setEmail}
                        placeholder={t('email')}
                        placeholderTextColor="#999"
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <TouchableOpacity style={styles.button} onPress={handleUpdate} disabled={loading}>
                        {loading
                            ? <ActivityIndicator color="#fff" />
                            : <Text style={styles.buttonText}>💾 {t('save')}</Text>
                        }
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.feedbackBtn} onPress={() => router.push('/feedback' as any)}>
                    <Text style={styles.feedbackText}>💬 {t('feedback')}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                    <Text style={styles.logoutText}>🚪 {t('logout')}</Text>
                </TouchableOpacity>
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
    avatarContainer: { alignItems: 'center', paddingBottom: 30, paddingTop: 10 },
    avatar: {
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center', alignItems: 'center', marginBottom: 10
    },
    avatarText: { fontSize: 36, fontWeight: 'bold', color: '#fff' },
    avatarName: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
    avatarEmail: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
    statsContainer: { flexDirection: 'row', padding: 16, gap: 10 },
    statCard: { flex: 1, borderRadius: 12, padding: 14, alignItems: 'center' },
    statNumber: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
    statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.85)', marginTop: 4, textAlign: 'center' },
    form: { margin: 16, borderRadius: 16, padding: 16 },
    formTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
    label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 8 },
    input: { borderWidth: 1.5, borderRadius: 12, padding: 14, fontSize: 16 },
    button: {
        backgroundColor: '#6C63FF', borderRadius: 12,
        padding: 16, alignItems: 'center', marginTop: 20
    },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    logoutBtn: {
        margin: 16, padding: 16, borderRadius: 12,
        backgroundColor: '#FF6584', alignItems: 'center'
    },
    logoutText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    feedbackBtn: {
        margin: 16, marginBottom: 0, padding: 16, borderRadius: 12,
        backgroundColor: '#43C6AC', alignItems: 'center'
    },
    feedbackText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});