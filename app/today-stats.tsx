import { useSettings } from '@/context/SettingsContext';
import api from '@/services/api';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const screenWidth = Dimensions.get('window').width;

export default function TodayStatsScreen() {
    const { colors, t } = useSettings();
    const [tasks, setTasks] = useState<any[]>([]);
    const [totalMinutes, setTotalMinutes] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchToday = async () => {
            try {
                const res = await api.get('/tasks/today');
                setTasks(res.data.tasks);
                setTotalMinutes(res.data.totalMinutes);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchToday();
    }, []);

    if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#6C63FF" />;

    const maxMinutes = Math.max(...tasks.map(t => t.duration || 0), 1);

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.header }]}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.backBtn}>{t('back')}</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('todayStats')}</Text>
                <View style={{ width: 60 }} />
            </View>

            <View style={styles.summaryContainer}>
                <View style={[styles.summaryCard, { backgroundColor: '#6C63FF' }]}>
                    <Text style={styles.summaryNumber}>{tasks.length}</Text>
                    <Text style={styles.summaryLabel}>{t('completed')}</Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: '#FF6584' }]}>
                    <Text style={styles.summaryNumber}>{totalMinutes}</Text>
                    <Text style={styles.summaryLabel}>{t('totalMinutes')}</Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: '#43C6AC' }]}>
                    <Text style={styles.summaryNumber}>{Math.round(totalMinutes / 60 * 10) / 10}</Text>
                    <Text style={styles.summaryLabel}>{t('totalHours')}</Text>
                </View>
            </View>

            <View style={[styles.chartContainer, { backgroundColor: colors.card }]}>
                <Text style={[styles.chartTitle, { color: colors.text }]}>{t('dailyWork')}</Text>
                {tasks.length > 0 ? (
                    <View style={styles.customChart}>
                        {tasks.map((task: any, index: number) => (
                            <View key={task._id} style={styles.barRow}>
                                <Text style={[styles.barLabel, { color: colors.subText }]} numberOfLines={1}>
                                    {task.title.slice(0, 8)}
                                </Text>
                                <View style={styles.barTrack}>
                                    <View style={[styles.barFill, {
                                        width: `${((task.duration || 0) / maxMinutes) * 100}%`,
                                        backgroundColor: index % 2 === 0 ? '#FF6584' : '#6C63FF'
                                    }]} />
                                </View>
                                <Text style={[styles.barValue, { color: colors.subText }]}>{task.duration || 0}dk</Text>
                            </View>
                        ))}
                    </View>
                ) : (
                    <View style={styles.noData}>
                        <Text style={styles.noDataEmoji}>📊</Text>
                        <Text style={[styles.noDataText, { color: colors.subText }]}>
                            {t('noDataToday')}
                        </Text>
                    </View>
                )}
            </View>

            <View style={[styles.listContainer, { backgroundColor: colors.card }]}>
                <Text style={[styles.chartTitle, { color: colors.text }]}>{t('completedTasks')}</Text>
                {tasks.length > 0 ? tasks.map((task: any) => (
                    <View key={task._id} style={[styles.taskRow, { borderBottomColor: colors.border }]}>
                        <Text style={styles.checkEmoji}>✅</Text>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.taskTitle, { color: colors.text }]}>{task.title}</Text>
                            {task.description ? <Text style={[styles.taskDesc, { color: colors.subText }]}>{task.description}</Text> : null}
                        </View>
                        <Text style={styles.taskDuration}>{task.duration || 0}dk</Text>
                    </View>
                )) : (
                    <Text style={[styles.noDataText, { color: colors.subText, textAlign: 'center', padding: 20 }]}>
                        {t('noDataToday')}
                    </Text>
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
    customChart: { gap: 12 },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    barLabel: { width: 70, fontSize: 12 },
    barTrack: { flex: 1, height: 20, backgroundColor: '#f0f0f0', borderRadius: 10, overflow: 'hidden' },
    barFill: { height: 20, borderRadius: 10, minWidth: 4 },
    barValue: { width: 40, fontSize: 12, textAlign: 'right' },
    noData: { alignItems: 'center', padding: 30 },
    noDataEmoji: { fontSize: 48 },
    noDataText: { fontSize: 14 },
    listContainer: { margin: 16, marginTop: 0, borderRadius: 16, padding: 16 },
    taskRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
    checkEmoji: { fontSize: 20, marginRight: 10 },
    taskTitle: { fontSize: 15, fontWeight: '600' },
    taskDesc: { fontSize: 12, marginTop: 2 },
    taskDuration: { fontSize: 13, color: '#43C6AC', fontWeight: 'bold' },
});