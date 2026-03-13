import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import api from '@/services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

type Task = {
  _id: string;
  title: string;
  description: string;
  dueDate: string;
  completed: boolean;
  reminderTime?: string;
  duration?: number;
};

type Stats = {
  totalTasks: number;
  completedTasks: number;
  todayCompletedTasks: number;
  todayMinutes: number;
  weeklyHours: number;
};

const motivationMessagesTR: string[] = [
  '🚀 Bugün bir adım daha at!',
  '💪 Başarı, küçük adımların toplamıdır.',
  '📚 Her gün biraz daha iyi ol.',
  '🎯 Hedefe odaklan, vazgeçme!',
  '⭐ Bugünün çalışması, yarının başarısıdır.',
  '🔥 Harika gidiyorsun, devam et!',
  '🌟 Kendine inan, yapabilirsin!',
];

const motivationMessagesEN: string[] = [
  '🚀 Take one more step today!',
  '💪 Success is the sum of small steps.',
  '📚 Get a little better every day.',
  '🎯 Stay focused, never give up!',
  '⭐ Today\'s work is tomorrow\'s success.',
  '🔥 You\'re doing great, keep going!',
  '🌟 Believe in yourself, you can do it!',
];

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const { t, colors, language } = useSettings();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [durationInput, setDurationInput] = useState('');
  const [todayMotivation, setTodayMotivation] = useState('');

  const fetchData = async () => {
    try {
      const [tasksRes, statsRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/tasks/stats'),
      ]);
      setTasks(tasksRes.data.tasks);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  useEffect(() => {
    const getMotivation = async () => {
      const savedDate = await AsyncStorage.getItem('motivationDate');
      const today = new Date().toDateString();
      const messages = language === 'tr' ? motivationMessagesTR : motivationMessagesEN;

      if (savedDate === today) {
        const saved = await AsyncStorage.getItem('motivation');
        // Dil uyumsuzluğu kontrolü
        const allMessages = [...motivationMessagesTR, ...motivationMessagesEN];
        const isCurrentLang = messages.includes(saved || '');
        if (saved && isCurrentLang) {
          setTodayMotivation(saved);
          return;
        }
      }

      const newMsg = messages[Math.floor(Math.random() * messages.length)];
      await AsyncStorage.setItem('motivation', newMsg);
      await AsyncStorage.setItem('motivationDate', today);
      setTodayMotivation(newMsg);
    };
    getMotivation();
  }, [language]);

  const handleComplete = (id: string) => {
    setCompletingId(id);
    setDurationInput('');
  };

  const handleDelete = (id: string) => {
    Alert.alert(t('deleteTask'), t('deleteConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'), style: 'destructive', onPress: async () => {
          try {
            await api.delete(`/tasks/${id}`);
            fetchData();
          } catch (err) {
            console.error(err);
          }
        }
      }
    ]);
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#6C63FF" />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.header }]}>
        <View>
          <Text style={styles.greeting}>{t('hello')}, {user?.name} 👋</Text>
          <Text style={styles.subGreeting}>{t('todayQuestion')}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={() => router.push('/profile' as any)} style={styles.settingsBtn}>
            <Text style={styles.settingsBtnText}>👤</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/settings' as any)} style={styles.settingsBtn}>
            <Text style={styles.settingsBtnText}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={showCompleted ? tasks : tasks.filter(task => !task.completed)}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} />}
        ListHeaderComponent={
          <>
            {/* Motivasyon */}
            <View style={[styles.motivationCard, { backgroundColor: colors.primary }]}>
              <Text style={styles.motivationText}>{todayMotivation}</Text>
            </View>

            {/* İstatistikler */}
            {stats && (
              <View style={styles.statsContainer}>
                <TouchableOpacity
                  style={[styles.statCard, { backgroundColor: '#6C63FF' }]}
                  onPress={() => router.push('/today-stats' as any)}
                >
                  <Text style={styles.statNumber}>{stats.todayMinutes}</Text>
                  <Text style={styles.statLabel}>{t('todayMinutes')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.statCard, { backgroundColor: '#FF6584' }]}
                  onPress={() => router.push('/weekly-stats?mode=weekly' as any)}
                >
                  <Text style={styles.statNumber}>{stats.weeklyHours}</Text>
                  <Text style={styles.statLabel}>{t('weeklyHours')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.statCard, { backgroundColor: '#43C6AC' }]}
                  onPress={() => setShowCompleted(true)}
                >
                  <Text style={styles.statNumber}>{stats.completedTasks}</Text>
                  <Text style={styles.statLabel}>{t('completed')}</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('myTasks')}</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  style={[styles.filterBtn, showCompleted && styles.filterBtnActive]}
                  onPress={() => setShowCompleted(!showCompleted)}
                >
                  <Text style={[styles.filterText, showCompleted && styles.filterTextActive]}>
                    {showCompleted ? t('all') : t('active')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => router.push('/add-task' as any)}
                >
                  <Text style={styles.addButtonText}>{t('add')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={[styles.taskCard, { backgroundColor: colors.card }, item.completed && styles.taskCompleted]}>
            <View style={styles.taskInfo}>
              <Text style={[styles.taskTitle, { color: colors.text }, item.completed && styles.taskTitleDone]}>
                {item.title}
              </Text>
              {item.description ? <Text style={[styles.taskDesc, { color: colors.subText }]}>{item.description}</Text> : null}
              <View style={styles.taskMeta}>
                {item.dueDate && (
                  <Text style={styles.taskDate}>📅 {item.dueDate.slice(0, 10)}</Text>
                )}
                {item.reminderTime && (
                  <Text style={styles.taskReminder}>🔔 {item.reminderTime}</Text>
                )}
                {item.duration ? (
                  <Text style={styles.taskDuration}>⏱ {item.duration} dk</Text>
                ) : null}
              </View>
            </View>
            <View style={styles.taskActions}>
              {!item.completed && (
                <TouchableOpacity onPress={() => handleComplete(item._id)} style={styles.completeBtn}>
                  <Text style={styles.completeText}>✓</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => handleDelete(item._id)} style={styles.deleteBtn}>
                <Text style={styles.deleteText}>🗑</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📝</Text>
            <Text style={[styles.emptyText, { color: colors.text }]}>{t('noTasks')}</Text>
            <Text style={[styles.emptySubText, { color: colors.subText }]}>{t('noTasksDesc')}</Text>
          </View>
        }
      />

      {/* Süre Modal */}
      {completingId && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: colors.card }]}>
            <Text style={styles.modalTitle}>{t('congrats')}</Text>
            <Text style={[styles.modalSubtitle, { color: colors.subText }]}>{t('howManyMinutes')}</Text>
            <TextInput
              style={[styles.modalInput, { borderColor: colors.border, color: colors.text }]}
              placeholder="Örn: 45"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={durationInput}
              onChangeText={setDurationInput}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalCancel, { borderColor: colors.border }]}
                onPress={() => setCompletingId(null)}
              >
                <Text style={[styles.modalCancelText, { color: colors.subText }]}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirm}
                onPress={async () => {
                  try {
                    await api.patch(`/tasks/${completingId}/complete`, {
                      duration: parseInt(durationInput) || 0
                    });
                    setCompletingId(null);
                    fetchData();
                  } catch (err) {
                    console.error(err);
                  }
                }}
              >
                <Text style={styles.modalConfirmText}>{t('complete')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, paddingTop: 60,
  },
  greeting: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  subGreeting: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  settingsBtn: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 8 },
  settingsBtnText: { fontSize: 20 },
  logoutText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  motivationCard: { margin: 16, borderRadius: 12, padding: 14, marginBottom: 4 },
  motivationText: { color: '#fff', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  statsContainer: { flexDirection: 'row', padding: 16, gap: 10 },
  statCard: { flex: 1, borderRadius: 12, padding: 14, alignItems: 'center' },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.85)', marginTop: 4, textAlign: 'center' },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 16, marginBottom: 8
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold' },
  addButton: { backgroundColor: '#6C63FF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  addButtonText: { color: '#fff', fontWeight: 'bold' },
  filterBtn: { backgroundColor: '#f0f0f0', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  filterBtnActive: { backgroundColor: '#6C63FF' },
  filterText: { color: '#666', fontWeight: 'bold', fontSize: 13 },
  filterTextActive: { color: '#fff' },
  taskCard: {
    flexDirection: 'row', marginHorizontal: 16,
    marginBottom: 10, borderRadius: 12, padding: 14,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2
  },
  taskCompleted: { opacity: 0.6 },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 16, fontWeight: 'bold' },
  taskTitleDone: { textDecorationLine: 'line-through', color: '#999' },
  taskDesc: { fontSize: 13, marginTop: 4 },
  taskMeta: { flexDirection: 'row', marginTop: 8, gap: 10, flexWrap: 'wrap' },
  taskDate: { fontSize: 12, color: '#6C63FF' },
  taskReminder: { fontSize: 12, color: '#FF6584' },
  taskDuration: { fontSize: 12, color: '#43C6AC' },
  taskActions: { justifyContent: 'space-around', paddingLeft: 10 },
  completeBtn: { backgroundColor: '#43C6AC', borderRadius: 8, padding: 8, marginBottom: 6 },
  completeText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  deleteBtn: { padding: 8 },
  deleteText: { fontSize: 18 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyEmoji: { fontSize: 60 },
  emptyText: { fontSize: 18, fontWeight: 'bold', marginTop: 16 },
  emptySubText: { fontSize: 14, marginTop: 8 },
  modalOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center'
  },
  modal: { borderRadius: 16, padding: 24, width: '80%', alignItems: 'center' },
  modalTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  modalSubtitle: { fontSize: 16, marginBottom: 16 },
  modalInput: {
    borderWidth: 1.5, borderRadius: 12,
    padding: 14, fontSize: 18, width: '100%', textAlign: 'center', marginBottom: 16
  },
  modalButtons: { flexDirection: 'row', gap: 12 },
  modalCancel: {
    flex: 1, padding: 12, borderRadius: 10, borderWidth: 1.5, alignItems: 'center'
  },
  modalCancelText: { fontWeight: 'bold' },
  modalConfirm: { flex: 1, padding: 12, borderRadius: 10, backgroundColor: '#6C63FF', alignItems: 'center' },
  modalConfirmText: { color: '#fff', fontWeight: 'bold' },
});