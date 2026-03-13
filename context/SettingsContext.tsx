import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

type Language = 'tr' | 'en';
type Theme = 'light' | 'dark';

type SettingsContextType = {
    language: Language;
    theme: Theme;
    setLanguage: (lang: Language) => void;
    setTheme: (theme: Theme) => void;
    t: (key: string) => string;
    colors: typeof lightColors;
};

const lightColors = {
    background: '#f8f8ff',
    card: '#ffffff',
    text: '#333333',
    subText: '#888888',
    border: '#e0e0e0',
    primary: '#6C63FF',
    danger: '#FF6584',
    success: '#43C6AC',
    header: '#6C63FF',
    headerText: '#ffffff',
};

const darkColors = {
    background: '#1a1a2e',
    card: '#16213e',
    text: '#ffffff',
    subText: '#aaaaaa',
    border: '#333366',
    primary: '#6C63FF',
    danger: '#FF6584',
    success: '#43C6AC',
    header: '#16213e',
    headerText: '#ffffff',
};

const translations = {
    tr: {
        hello: 'Merhaba',
        todayQuestion: 'Bugün ne çalışacaksın?',
        logout: 'Çıkış',
        todayMinutes: 'Bugün (dk)',
        weeklyHours: 'Bu hafta (saat)',
        completed: 'Tamamlanan',
        myTasks: 'Görevlerim',
        active: 'Aktif',
        all: 'Tümü',
        add: '+ Ekle',
        noTasks: 'Henüz görev yok!',
        noTasksDesc: 'Yeni bir görev ekle ve çalışmaya başla.',
        deleteTask: 'Görevi Sil',
        deleteConfirm: 'Bu görevi silmek istediğine emin misin?',
        cancel: 'İptal',
        delete: 'Sil',
        congrats: 'Tebrikler! 🎉',
        howManyMinutes: 'Kaç dakika çalıştın?',
        complete: 'Tamamla',
        newTask: 'Yeni Görev',
        back: '← Geri',
        taskTitle: 'Görev Başlığı *',
        taskTitlePlaceholder: 'Örn: React Native çalış',
        description: 'Açıklama',
        descriptionPlaceholder: 'Görev hakkında detay ekle...',
        dueDate: 'Bitiş Tarihi',
        dueDatePlaceholder: 'YYYY-MM-DD',
        reminder: '🔔 Hatırlatıcı Saati',
        reminderPlaceholder: 'Örn: 19:00',
        duration: '⏱ Süre (dakika)',
        durationPlaceholder: 'Örn: 60',
        addTask: '✓ Görevi Ekle',
        error: 'Hata',
        titleRequired: 'Görev başlığı zorunlu',
        taskAddFailed: 'Görev eklenemedi',
        settings: 'Ayarlar',
        language: 'Dil',
        theme: 'Tema',
        lightTheme: 'Açık',
        darkTheme: 'Koyu',
        turkish: 'Türkçe',
        english: 'İngilizce',
        profile: 'Profil',
        editProfile: 'Profili Düzenle',
        name: 'İsim',
        email: 'E-posta',
        save: 'Kaydet',
        updateSuccess: 'Güncellendi!',
        updateFailed: 'Güncellenemedi',
        totalTasks: 'Toplam Görev',
        weeklyHoursProfile: 'Haftalık Saat',
        feedback: 'Geri Bildirim',
        feedbackDesc: 'Uygulama hakkında yorum, öneri veya şikayetlerinizi bizimle paylaşın.',
        feedbackType: 'Tür',
        feedbackMessage: 'Mesajınız *',
        feedbackMessagePlaceholder: 'Mesajınızı buraya yazın...',
        feedbackEmail: 'E-posta (opsiyonel)',
        feedbackEmailPlaceholder: 'Geri dönüş için e-posta',
        feedbackSend: '📤 Gönder',
        comment: '💬 Yorum',
        suggestion: '💡 Öneri',
        complaint: '⚠️ Şikayet',
        feedbackSuccess: 'Geri bildiriminiz alındı, teşekkürler!',
        feedbackFailed: 'Gönderilemedi',
        todayStats: 'Bugünkü İstatistik',
        weeklyStats: 'Haftalık İstatistik',
        totalHours: 'Toplam Saat',
        totalMinutes: 'Toplam Dakika',
        bestDay: 'En İyi Gün',
        dailyWork: 'Görev Başına Süre (Dakika)',
        completedTasks: 'Tamamlanan Görevler',
        noDataToday: 'Bugün henüz görev tamamlanmadı!',
        noDataWeekly: 'Henüz veri yok. Görev tamamlayarak istatistik oluştur!',
        dailyDetail: 'Günlük Detay',
        forgotPassword: 'Şifremi Unuttum',
        forgotPasswordSubtitle: 'Kayıtlı e-posta adresinizi girin, size sıfırlama kodu gönderelim.',
        sendCode: '📧 Kod Gönder',
        enterCode: 'adresine gönderilen 6 haneli kodu girin.',
        newPassword: 'Yeni şifre',
        resetPassword: '🔑 Şifreyi Sıfırla',
        resendCode: 'Kodu tekrar gönder',
        codeSent: 'Sıfırlama kodu e-postanıza gönderildi',
        passwordReset: 'Şifre başarıyla sıfırlandı',
        fillAllFields: 'Tüm alanları doldur',
        passwordMinLength: 'Şifre en az 6 karakter olmalı',
        emailRequired: 'E-posta zorunlu',
        sendFailed: 'Gönderilemedi',
        resetFailed: 'Sıfırlanamadı',
        sixDigitCode: '6 haneli kod',
        emailPlaceholder: 'E-posta',
        passwordPlaceholder: 'Şifre',
        loginButton: 'Giriş Yap',
        forgotPasswordLink: 'Şifreni mi unuttun?',
        resetLink: 'Sıfırla',
        noAccount: 'Hesabın yok mu?',
        registerLink: 'Kayıt ol',
        loginFailed: 'Giriş başarısız',
        createAccount: 'Hesap Oluştur',
        joinStudyPlanner: "Study Planner'a katıl!",
        namePlaceholder: 'Ad Soyad',
        confirmPasswordPlaceholder: 'Şifre tekrar',
        passwordsNotMatch: 'Şifreler eşleşmiyor',
        registerFailed: 'Kayıt başarısız',
        registerButton: 'Kayıt Ol',
        hasAccount: 'Zaten hesabın var mı?',
        loginLink: 'Giriş yap',
    },
    en: {
        hello: 'Hello',
        todayQuestion: 'What will you study today?',
        logout: 'Logout',
        todayMinutes: 'Today (min)',
        weeklyHours: 'This week (hrs)',
        completed: 'Completed',
        myTasks: 'My Tasks',
        active: 'Active',
        all: 'All',
        add: '+ Add',
        noTasks: 'No tasks yet!',
        noTasksDesc: 'Add a new task and start studying.',
        deleteTask: 'Delete Task',
        deleteConfirm: 'Are you sure you want to delete this task?',
        cancel: 'Cancel',
        delete: 'Delete',
        congrats: 'Congrats! 🎉',
        howManyMinutes: 'How many minutes did you study?',
        complete: 'Complete',
        newTask: 'New Task',
        back: '← Back',
        taskTitle: 'Task Title *',
        taskTitlePlaceholder: 'E.g: Study React Native',
        description: 'Description',
        descriptionPlaceholder: 'Add details about the task...',
        dueDate: 'Due Date',
        dueDatePlaceholder: 'YYYY-MM-DD',
        reminder: '🔔 Reminder Time',
        reminderPlaceholder: 'E.g: 19:00',
        duration: '⏱ Duration (minutes)',
        durationPlaceholder: 'E.g: 60',
        addTask: '✓ Add Task',
        error: 'Error',
        titleRequired: 'Task title is required',
        taskAddFailed: 'Failed to add task',
        settings: 'Settings',
        language: 'Language',
        theme: 'Theme',
        lightTheme: 'Light',
        darkTheme: 'Dark',
        turkish: 'Turkish',
        english: 'English',
        profile: 'Profile',
        editProfile: 'Edit Profile',
        name: 'Name',
        email: 'Email',
        save: 'Save',
        updateSuccess: 'Updated!',
        updateFailed: 'Update failed',
        totalTasks: 'Total Tasks',
        weeklyHoursProfile: 'Weekly Hours',
        feedback: 'Feedback',
        feedbackDesc: 'Share your comments, suggestions or complaints about the app.',
        feedbackType: 'Type',
        feedbackMessage: 'Your Message *',
        feedbackMessagePlaceholder: 'Write your message here...',
        feedbackEmail: 'Email (optional)',
        feedbackEmailPlaceholder: 'Email for response',
        feedbackSend: '📤 Send',
        comment: '💬 Comment',
        suggestion: '💡 Suggestion',
        complaint: '⚠️ Complaint',
        feedbackSuccess: 'Your feedback has been received, thank you!',
        feedbackFailed: 'Could not send',
        todayStats: "Today's Statistics",
        weeklyStats: 'Weekly Statistics',
        totalHours: 'Total Hours',
        totalMinutes: 'Total Minutes',
        bestDay: 'Best Day',
        dailyWork: 'Duration per Task (Minutes)',
        completedTasks: 'Completed Tasks',
        noDataToday: 'No tasks completed today!',
        noDataWeekly: 'No data yet. Complete tasks to generate statistics!',
        dailyDetail: 'Daily Detail',
        forgotPassword: 'Forgot Password',
        forgotPasswordSubtitle: 'Enter your registered email address and we will send you a reset code.',
        sendCode: '📧 Send Code',
        enterCode: 'Enter the 6-digit code sent to',
        newPassword: 'New password',
        resetPassword: '🔑 Reset Password',
        resendCode: 'Resend code',
        codeSent: 'Reset code sent to your email',
        passwordReset: 'Password successfully reset',
        fillAllFields: 'Fill in all fields',
        passwordMinLength: 'Password must be at least 6 characters',
        emailRequired: 'Email is required',
        sendFailed: 'Could not send',
        resetFailed: 'Could not reset',
        sixDigitCode: '6-digit code',
        emailPlaceholder: 'Email',
        passwordPlaceholder: 'Password',
        loginButton: 'Login',
        forgotPasswordLink: 'Forgot your password?',
        resetLink: 'Reset',
        noAccount: "Don't have an account?",
        registerLink: 'Sign up',
        loginFailed: 'Login failed',
        createAccount: 'Create Account',
        joinStudyPlanner: 'Join Study Planner!',
        namePlaceholder: 'Full Name',
        confirmPasswordPlaceholder: 'Confirm password',
        passwordsNotMatch: 'Passwords do not match',
        registerFailed: 'Registration failed',
        registerButton: 'Sign Up',
        hasAccount: 'Already have an account?',
        loginLink: 'Login',
    }
};

const SettingsContext = createContext<SettingsContextType>({} as SettingsContextType);

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
    const [language, setLanguageState] = useState<Language>('tr');
    const [theme, setThemeState] = useState<Theme>('light');

    useEffect(() => {
        const load = async () => {
            const lang = await AsyncStorage.getItem('language');
            const th = await AsyncStorage.getItem('theme');
            if (lang) setLanguageState(lang as Language);
            if (th) setThemeState(th as Theme);
        };
        load();
    }, []);

    const setLanguage = async (lang: Language) => {
        setLanguageState(lang);
        await AsyncStorage.setItem('language', lang);
    };

    const setTheme = async (th: Theme) => {
        setThemeState(th);
        await AsyncStorage.setItem('theme', th);
    };

    const t = (key: string) => {
        return (translations[language] as any)[key] || key;
    };

    const colors = theme === 'light' ? lightColors : darkColors;

    return (
        <SettingsContext.Provider value={{ language, theme, setLanguage, setTheme, t, colors }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => useContext(SettingsContext);
