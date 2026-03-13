import { useSettings } from '@/context/SettingsContext';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const languages = [
    { code: 'tr', label: 'Türkçe', flag: '🇹🇷', sub: 'Turkish' },
    { code: 'en', label: 'English', flag: '🇬🇧', sub: 'İngilizce' },
];

export default function LanguageSelectScreen() {
    const { setLanguage } = useSettings();

    const handleSelect = async (code: 'tr' | 'en') => {
        await setLanguage(code);
        router.replace('/login' as any);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.emoji}>🌍</Text>
            <Text style={styles.title}>Dil Seçiniz</Text>
            <Text style={styles.subtitle}>Select Language</Text>

            <View style={styles.list}>
                {languages.map((lang) => (
                    <TouchableOpacity
                        key={lang.code}
                        style={styles.item}
                        onPress={() => handleSelect(lang.code as 'tr' | 'en')}
                    >
                        <Text style={styles.flag}>{lang.flag}</Text>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.langLabel}>{lang.label}</Text>
                            <Text style={styles.langSub}>{lang.sub}</Text>
                        </View>
                        <Text style={styles.arrow}>›</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff', justifyContent: 'center', padding: 24 },
    emoji: { fontSize: 60, textAlign: 'center', marginBottom: 16 },
    title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', color: '#6C63FF' },
    subtitle: { fontSize: 16, textAlign: 'center', color: '#999', marginBottom: 40 },
    list: { borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#e0e0e0' },
    item: {
        flexDirection: 'row', alignItems: 'center',
        padding: 18, borderBottomWidth: 1, borderBottomColor: '#e0e0e0',
        backgroundColor: '#fff',
    },
    flag: { fontSize: 30, marginRight: 16 },
    langLabel: { fontSize: 18, fontWeight: '600', color: '#333' },
    langSub: { fontSize: 13, color: '#999', marginTop: 2 },
    arrow: { fontSize: 24, color: '#ccc' },
});