import { useSettings } from '@/context/SettingsContext';
import api from '@/services/api';
import { router } from 'expo-router';
import { useLocalSearchParams } from 'expo-router/build/hooks';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function WeeklyStatsScreen() {
    const { colors, t } = useSettings();
    const { mode } = useLocalSearchParams();
    const isToday = mode === 'today';
    const [weeklyData, setWeeklyData] = useState<any>(null);
    const [todayData, setTodayData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/tasks/weekly');
                const days = res.data.days;
                setWeeklyData(days);
                setTodayData(days[days.length - 1]);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#6C63FF" />;

    const displayData = isToday ? [todayData] : weeklyData;
    const title = isToday ? t('todayStats') : t('weeklyStats');
    const totalMinutes = displayData?.reduce((sum: number, d: any) => sum + d.minutes, 0) || 0;
    const totalHours = Math.round(totalMinutes / 60 * 10) / 10;
    const bestDay = displayData?.reduce((best: any, d: any) => d.minutes > (best?.minutes || 0) ? d : best, null);
    const maxMinutes = Math.max(...(displayData?.map((d: any) => d.minutes) || [1]), 1);

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.header }]}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.backBtn}>{t('back')}</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{title}</Text>
                <View style={{ width: 60 }} />
            </View>

            <View style={styles.summaryContainer}>
                <View style={[styles.summaryCard, { backgroundColor: '#6C63FF' }]}>
                    <Text style={styles.summaryNumber}>{totalHours}</Text>
                    <Text style={styles.summaryLabel}>{t('totalHours')}</Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: '#FF6584' }]}>
                    <Text style={styles.summaryNumber}>{totalMinutes}</Text>
                    <Text style={styles.summaryLabel}>{t('totalMinutes')}</Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: '#43C6AC' }]}>
                    <Text style={styles.summaryNumber}>{isToday ? totalMinutes : bestDay?.day || '-'}</Text>
                    <Text style={styles.summaryLabel}>{isToday ? t('todayMinutes') : t('bestDay')}</Text>
                </View>
            </View>

            <View style={[styles.chartContainer, { backgroundColor: colors.card }]}>
                <Text style={[styles.chartTitle, { color: colors.text }]}>{t('dailyWork')}</Text>
                {totalMinutes > 0 ? (
                    <View style={styles.customChart}>
                        {displayData?.map((d: any, index: number) => (
                            <View key={index} style={styles.barRow}>
                                <Text style={[styles.barLabel, { color: colors.subText }]}>{d.day}</Text>
                                <View style={styles.barTrack}>
                                    <View style={[styles.barFill, {
                                        width: `${(d.minutes / maxMinutes) * 100}%`,
                                        backgroundColor: '#6C63FF'
                                    }]} />
                                </View>
                                <Text style={[styles.barValue, { color: colors.subText }]}>{d.minutes}dk</Text>
                            </View>
                        ))}
                    </View>
                ) : (
                    <View style={styles.noData}>
                        <Text style={styles.noDataEmoji}>📊</Text>
                        <Text style={[styles.noDataText, { color: colors.subText }]}>
                            {isToday ? t('noDataToday') : t('noDataWeekly')}
                        </Text>
                    </View>
                )}
            </View>
        </ScrollView>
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
    summaryContainer: { flexDirection: 'row', padding: 16, gap: 10 },
    summaryCard: { flex: 1, borderRadius: 12, padding: 14, alignItems: 'center' },
    summaryNumber: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
    summaryLabel: { fontSize: 10, color: 'rgba(255,255,255,0.85)', marginTop: 4, textAlign: 'center' },
    chartContainer: { margin: 16, borderRadius: 16, padding: 16 },
    chartTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
    noData: { alignItems: 'center', padding: 30 },
    noDataEmoji: { fontSize: 48 },
    noDataText: { fontSize: 14, textAlign: 'center', marginTop: 12 },
    customChart: { gap: 12 },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    barLabel: { width: 40, fontSize: 12 },
    barTrack: { flex: 1, height: 20, backgroundColor: '#f0f0f0', borderRadius: 10, overflow: 'hidden' },
    barFill: { height: 20, borderRadius: 10, minWidth: 4 },
    barValue: { width: 45, fontSize: 12, textAlign: 'right' },
    detailContainer: { margin: 16, marginTop: 0, borderRadius: 16, padding: 16 },
    dayRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    dayName: { width: 40, fontSize: 13, fontWeight: '600' },
    barContainer: { flex: 1, height: 12, backgroundColor: '#f0f0f0', borderRadius: 6, marginHorizontal: 10 },
    bar: { height: 12, borderRadius: 6 },
    dayMinutes: { width: 45, fontSize: 12, textAlign: 'right' },
});