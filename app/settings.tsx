import { useSettings } from '@/context/SettingsContext';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const languages = [
    { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
];

export default function SettingsScreen() {
    const { t, colors, theme, setTheme, language, setLanguage } = useSettings();

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.header }]}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.backBtn}>{t('back')}</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('settings')}</Text>
                <View style={{ width: 60 }} />
            </View>

            <ScrollView style={styles.content}>
                {/* Tema */}
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>{t('theme')}</Text>
                    <TouchableOpacity
                        style={[styles.listItem, { borderBottomColor: colors.border }]}
                        onPress={() => setTheme('light')}
                    >
                        <Text style={styles.listItemIcon}>☀️</Text>
                        <Text style={[styles.listItemText, { color: colors.text }]}>{t('lightTheme')}</Text>
                        {theme === 'light' && <Text style={styles.checkmark}>✓</Text>}
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.listItem, { borderBottomColor: colors.border, borderBottomWidth: 0 }]}
                        onPress={() => setTheme('dark')}
                    >
                        <Text style={styles.listItemIcon}>🌙</Text>
                        <Text style={[styles.listItemText, { color: colors.text }]}>{t('darkTheme')}</Text>
                        {theme === 'dark' && <Text style={styles.checkmark}>✓</Text>}
                    </TouchableOpacity>
                </View>

                {/* Dil */}
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>{t('language')}</Text>
                    {languages.map((lang, index) => (
                        <TouchableOpacity
                            key={lang.code}
                            style={[
                                styles.listItem,
                                { borderBottomColor: colors.border },
                                index === languages.length - 1 && { borderBottomWidth: 0 }
                            ]}
                            onPress={() => setLanguage(lang.code as 'tr' | 'en')}
                        >
                            <Text style={styles.listItemIcon}>{lang.flag}</Text>
                            <Text style={[styles.listItemText, { color: colors.text }]}>{lang.label}</Text>
                            {language === lang.code && <Text style={styles.checkmark}>✓</Text>}
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </View>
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
    content: { padding: 16 },
    card: {
        borderRadius: 16, marginBottom: 16,
        shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
        overflow: 'hidden',
    },
    cardTitle: {
        fontSize: 13, fontWeight: '600', color: '#999',
        paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8,
        textTransform: 'uppercase', letterSpacing: 0.5,
    },
    listItem: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 16, paddingVertical: 14,
        borderBottomWidth: 1,
    },
    listItemIcon: { fontSize: 22, marginRight: 14 },
    listItemText: { flex: 1, fontSize: 16 },
    checkmark: { fontSize: 18, color: '#6C63FF', fontWeight: 'bold' },
});