import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Settings, Target, Bell, Shield, CircleHelp as HelpCircle, CreditCard as Edit, Save, MessageCircle, Share } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserProfile {
  name: string;
  age: string;
  weight: string;
  height: string;
  activityLevel: string;
  dailyCalorieGoal: number;
  telegramConnected: boolean;
  notifications: {
    breakfast: boolean;
    lunch: boolean;
    dinner: boolean;
    water: boolean;
  };
}

const ACTIVITY_LEVELS = [
  { key: 'sedentary', label: 'Малоподвижный' },
  { key: 'light', label: 'Легкая активность' },
  { key: 'moderate', label: 'Умеренная активность' },
  { key: 'active', label: 'Высокая активность' },
  { key: 'very_active', label: 'Очень высокая активность' },
];

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    age: '',
    weight: '',
    height: '',
    activityLevel: 'moderate',
    dailyCalorieGoal: 2000,
    telegramConnected: false,
    notifications: {
      breakfast: true,
      lunch: true,
      dinner: true,
      water: false,
    },
  });
  const [editing, setEditing] = useState(false);
  const [telegramBotInfo, setTelegramBotInfo] = useState({
    botUsername: '@CalorieCounterBot',
    connected: false,
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const stored = await AsyncStorage.getItem('userProfile');
      if (stored) {
        setProfile(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Ошибка загрузки профиля:', error);
    }
  };

  const saveProfile = async () => {
    try {
      await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
      setEditing(false);
      Alert.alert('Успешно', 'Профиль сохранен');
    } catch (error) {
      console.error('Ошибка сохранения профиля:', error);
      Alert.alert('Ошибка', 'Не удалось сохранить профиль');
    }
  };

  const calculateBMR = () => {
    const weight = parseFloat(profile.weight);
    const height = parseFloat(profile.height);
    const age = parseFloat(profile.age);

    if (!weight || !height || !age) return 0;

    // Формула Миффлина-Сан Жеора (для мужчин)
    // Для женщин нужно вычесть дополнительно 161 ккал
    const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9,
    };

    return Math.round(bmr * activityMultipliers[profile.activityLevel as keyof typeof activityMultipliers]);
  };

  const calculateBMI = () => {
    const weight = parseFloat(profile.weight);
    const height = parseFloat(profile.height);

    if (!weight || !height) return 0;

    const bmi = weight / ((height / 100) ** 2);
    return Math.round(bmi * 10) / 10;
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { category: 'Недостаток веса', color: '#3B82F6' };
    if (bmi < 25) return { category: 'Нормальный вес', color: '#10B981' };
    if (bmi < 30) return { category: 'Избыточный вес', color: '#F59E0B' };
    return { category: 'Ожирение', color: '#EF4444' };
  };

  const connectTelegram = () => {
    Alert.alert(
      'Подключение Telegram',
      `Для подключения к боту:\n\n1. Найдите бота ${telegramBotInfo.botUsername} в Telegram\n2. Нажмите /start\n3. Отправьте команду /connect с вашим ID: ${Date.now()}\n\nБот будет отправлять уведомления о приемах пищи и позволит добавлять продукты через сообщения.`,
      [
        { text: 'Отмена', style: 'cancel' },
        { 
          text: 'Понятно', 
          onPress: () => {
            // В реальном приложении здесь будет проверка подключения
            setProfile({...profile, telegramConnected: true});
            setTelegramBotInfo({...telegramBotInfo, connected: true});
          }
        }
      ]
    );
  };

  const disconnectTelegram = () => {
    Alert.alert(
      'Отключить Telegram',
      'Вы уверены, что хотите отключить Telegram бота?',
      [
        { text: 'Отмена', style: 'cancel' },
        { 
          text: 'Отключить', 
          style: 'destructive',
          onPress: () => {
            setProfile({...profile, telegramConnected: false});
            setTelegramBotInfo({...telegramBotInfo, connected: false});
          }
        }
      ]
    );
  };

  const toggleNotification = (type: keyof typeof profile.notifications) => {
    setProfile({
      ...profile,
      notifications: {
        ...profile.notifications,
        [type]: !profile.notifications[type],
      }
    });
  };

  const bmi = calculateBMI();
  const bmr = calculateBMR();
  const bmiInfo = getBMICategory(bmi);

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#4F46E5', '#7C3AED']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <User size={28} color="white" />
          <Text style={styles.headerTitle}>Профиль</Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => editing ? saveProfile() : setEditing(true)}
          >
            {editing ? <Save size={24} color="white" /> : <Edit size={24} color="white" />}
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Основная информация */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Основная информация</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Имя</Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={profile.name}
              onChangeText={(text) => setProfile({...profile, name: text})}
              placeholder="Введите ваше имя"
              editable={editing}
            />
          </View>

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.inputLabel}>Возраст</Text>
              <TextInput
                style={[styles.input, !editing && styles.inputDisabled]}
                value={profile.age}
                onChangeText={(text) => setProfile({...profile, age: text})}
                placeholder="25"
                keyboardType="numeric"
                editable={editing}
              />
            </View>
            <View style={styles.halfInput}>
              <Text style={styles.inputLabel}>Вес (кг)</Text>
              <TextInput
                style={[styles.input, !editing && styles.inputDisabled]}
                value={profile.weight}
                onChangeText={(text) => setProfile({...profile, weight: text})}
                placeholder="70"
                keyboardType="numeric"
                editable={editing}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Рост (см)</Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={profile.height}
              onChangeText={(text) => setProfile({...profile, height: text})}
              placeholder="175"
              keyboardType="numeric"
              editable={editing}
            />
          </View>

          {editing && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Уровень активности</Text>
              <View style={styles.activityButtons}>
                {ACTIVITY_LEVELS.map((level) => (
                  <TouchableOpacity
                    key={level.key}
                    style={[
                      styles.activityButton,
                      profile.activityLevel === level.key && styles.activityButtonActive,
                    ]}
                    onPress={() => setProfile({...profile, activityLevel: level.key})}
                  >
                    <Text
                      style={[
                        styles.activityButtonText,
                        profile.activityLevel === level.key && styles.activityButtonTextActive,
                      ]}
                    >
                      {level.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Статистика здоровья */}
        {profile.weight && profile.height && profile.age && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Статистика здоровья</Text>
            
            <View style={styles.healthStats}>
              <View style={styles.healthStat}>
                <Text style={styles.healthStatValue}>{bmi}</Text>
                <Text style={styles.healthStatLabel}>ИМТ</Text>
                <Text style={[styles.bmiCategory, { color: bmiInfo.color }]}>
                  {bmiInfo.category}
                </Text>
              </View>
              <View style={styles.healthStat}>
                <Text style={styles.healthStatValue}>{bmr}</Text>
                <Text style={styles.healthStatLabel}>БМР (ккал/день)</Text>
                <Text style={styles.bmiCategory}>
                  Базовый метаболизм
                </Text>
              </View>
            </View>

            <View style={styles.calorieGoal}>
              <Target size={20} color="#4F46E5" />
              <Text style={styles.calorieGoalText}>
                Рекомендуемая норма: {bmr} ккал/день
              </Text>
            </View>
          </View>
        )}

        {/* Telegram интеграция */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Telegram бот</Text>
          
          <View style={styles.telegramCard}>
            <View style={styles.telegramHeader}>
              <MessageCircle size={24} color="#229ED9" />
              <View style={styles.telegramInfo}>
                <Text style={styles.telegramTitle}>Чат-бот для счетчика калорий</Text>
                <Text style={styles.telegramUsername}>{telegramBotInfo.botUsername}</Text>
              </View>
              <View style={[styles.statusDot, { 
                backgroundColor: profile.telegramConnected ? '#10B981' : '#EF4444' 
              }]} />
            </View>
            
            <Text style={styles.telegramDescription}>
              Подключите Telegram бота для получения напоминаний о приемах пищи и возможности добавлять продукты через сообщения.
            </Text>
            
            <View style={styles.telegramFeatures}>
              <Text style={styles.featureItem}>• Напоминания о завтраке, обеде и ужине</Text>
              <Text style={styles.featureItem}>• Добавление продуктов текстом</Text>
              <Text style={styles.featureItem}>• Просмотр дневной статистики</Text>
              <Text style={styles.featureItem}>• Быстрые команды для популярных продуктов</Text>
            </View>

            <TouchableOpacity
              style={[styles.telegramButton, profile.telegramConnected && styles.telegramButtonConnected]}
              onPress={profile.telegramConnected ? disconnectTelegram : connectTelegram}
            >
              <Text style={[styles.telegramButtonText, profile.telegramConnected && styles.telegramButtonTextConnected]}>
                {profile.telegramConnected ? 'Отключить бота' : 'Подключить бота'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Уведомления */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Уведомления</Text>
          
          <View style={styles.notificationItem}>
            <View style={styles.notificationInfo}>
              <Bell size={20} color="#6B7280" />
              <Text style={styles.notificationText}>Напоминание о завтраке</Text>
            </View>
            <Switch
              value={profile.notifications.breakfast}
              onValueChange={() => toggleNotification('breakfast')}
              trackColor={{ false: '#E5E7EB', true: '#10B981' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.notificationItem}>
            <View style={styles.notificationInfo}>
              <Bell size={20} color="#6B7280" />
              <Text style={styles.notificationText}>Напоминание об обеде</Text>
            </View>
            <Switch
              value={profile.notifications.lunch}
              onValueChange={() => toggleNotification('lunch')}
              trackColor={{ false: '#E5E7EB', true: '#10B981' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.notificationItem}>
            <View style={styles.notificationInfo}>
              <Bell size={20} color="#6B7280" />
              <Text style={styles.notificationText}>Напоминание об ужине</Text>
            </View>
            <Switch
              value={profile.notifications.dinner}
              onValueChange={() => toggleNotification('dinner')}
              trackColor={{ false: '#E5E7EB', true: '#10B981' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.notificationItem}>
            <View style={styles.notificationInfo}>
              <Bell size={20} color="#6B7280" />
              <Text style={styles.notificationText}>Напоминание о воде</Text>
            </View>
            <Switch
              value={profile.notifications.water}
              onValueChange={() => toggleNotification('water')}
              trackColor={{ false: '#E5E7EB', true: '#10B981' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Дополнительные опции */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.menuItem}>
            <Shield size={20} color="#6B7280" />
            <Text style={styles.menuItemText}>Конфиденциальность</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Share size={20} color="#6B7280" />
            <Text style={styles.menuItemText}>Поделиться приложением</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <HelpCircle size={20} color="#6B7280" />
            <Text style={styles.menuItemText}>Помощь и поддержка</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  editButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
  },
  inputDisabled: {
    backgroundColor: '#F3F4F6',
    color: '#6B7280',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  halfInput: {
    flex: 1,
    marginRight: 10,
  },
  activityButtons: {
    gap: 8,
  },
  activityButton: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  activityButtonActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  activityButtonText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  activityButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  healthStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  healthStat: {
    alignItems: 'center',
  },
  healthStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  healthStatLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 5,
  },
  bmiCategory: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  calorieGoal: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    padding: 15,
    borderRadius: 10,
  },
  calorieGoalText: {
    fontSize: 16,
    color: '#4F46E5',
    marginLeft: 10,
    fontWeight: '600',
  },
  telegramCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 15,
  },
  telegramHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  telegramInfo: {
    flex: 1,
    marginLeft: 12,
  },
  telegramTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  telegramUsername: {
    fontSize: 14,
    color: '#229ED9',
    marginTop: 2,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  telegramDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 15,
  },
  telegramFeatures: {
    marginBottom: 20,
  },
  featureItem: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 5,
  },
  telegramButton: {
    backgroundColor: '#229ED9',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  telegramButtonConnected: {
    backgroundColor: '#F3F4F6',
  },
  telegramButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  telegramButtonTextConnected: {
    color: '#6B7280',
  },
  notificationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  notificationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  notificationText: {
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuItemText: {
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 12,
  },
  bottomPadding: {
    height: 50,
  },
});