import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Calendar, TrendingUp, Target, ChartBar as BarChart3, ChevronLeft, ChevronRight } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface DailyData {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  products: any[];
}

export default function HistoryScreen() {
  const [weeklyData, setWeeklyData] = useState<DailyData[]>([]);
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date());
  const [weeklyStats, setWeeklyStats] = useState({
    avgCalories: 0,
    totalCalories: 0,
    daysLogged: 0,
    goalDays: 0,
  });

  useEffect(() => {
    loadWeeklyData();
  }, [currentWeekStart]);

  const loadWeeklyData = async () => {
    try {
      const weekStart = new Date(currentWeekStart);
      const weekData: DailyData[] = [];

      for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + i);
        const dateString = date.toDateString();

        const stored = await AsyncStorage.getItem(`daily_${dateString}`);
        const products = stored ? JSON.parse(stored) : [];

        const dailyStats = products.reduce(
          (acc: any, product: any) => ({
            calories: acc.calories + (product.calories * product.amount) / 100,
            protein: acc.protein + (product.protein * product.amount) / 100,
            carbs: acc.carbs + (product.carbs * product.amount) / 100,
            fat: acc.fat + (product.fat * product.amount) / 100,
          }),
          { calories: 0, protein: 0, carbs: 0, fat: 0 }
        );

        weekData.push({
          date: dateString,
          ...dailyStats,
          products,
        });
      }

      setWeeklyData(weekData);
      calculateWeeklyStats(weekData);
    } catch (error) {
      console.error('Ошибка загрузки истории:', error);
    }
  };

  const calculateWeeklyStats = (data: DailyData[]) => {
    const daysWithData = data.filter(day => day.calories > 0);
    const totalCalories = data.reduce((sum, day) => sum + day.calories, 0);
    const avgCalories = daysWithData.length > 0 ? totalCalories / daysWithData.length : 0;
    const goalDays = data.filter(day => day.calories >= 1500 && day.calories <= 2500).length;

    setWeeklyStats({
      avgCalories,
      totalCalories,
      daysLogged: daysWithData.length,
      goalDays,
    });
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(currentWeekStart.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeekStart(newDate);
  };

  const getWeekRange = () => {
    const start = new Date(currentWeekStart);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    
    return `${start.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} - ${end.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}`;
  };

  const getDayName = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Сегодня';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Вчера';
    } else {
      return date.toLocaleDateString('ru-RU', { weekday: 'short' });
    }
  };

  const getCalorieColor = (calories: number) => {
    if (calories === 0) return '#E5E7EB';
    if (calories < 1000) return '#FEF3C7';
    if (calories < 1500) return '#FDE68A';
    if (calories < 2000) return '#10B981';
    if (calories < 2500) return '#059669';
    return '#EF4444';
  };

  const getCalorieStatus = (calories: number) => {
    if (calories === 0) return 'Нет данных';
    if (calories < 1000) return 'Мало';
    if (calories < 1500) return 'Недостаточно';
    if (calories < 2500) return 'Норма';
    return 'Превышение';
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#7C3AED', '#8B5CF6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Calendar size={28} color="white" />
          <Text style={styles.headerTitle}>История питания</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Недельная статистика */}
        <View style={styles.weeklyStatsCard}>
          <Text style={styles.statsTitle}>Статистика за неделю</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <TrendingUp size={24} color="#4F46E5" />
              <Text style={styles.statValue}>{Math.round(weeklyStats.avgCalories)}</Text>
              <Text style={styles.statLabel}>Средние ккал/день</Text>
            </View>
            <View style={styles.statItem}>
              <Target size={24} color="#10B981" />
              <Text style={styles.statValue}>{weeklyStats.goalDays}/7</Text>
              <Text style={styles.statLabel}>Дней в норме</Text>
            </View>
            <View style={styles.statItem}>
              <BarChart3 size={24} color="#F59E0B" />
              <Text style={styles.statValue}>{weeklyStats.daysLogged}/7</Text>
              <Text style={styles.statLabel}>Дней с данными</Text>
            </View>
          </View>
        </View>

        {/* Навигация по неделям */}
        <View style={styles.weekNavigation}>
          <TouchableOpacity 
            style={styles.navButton}
            onPress={() => navigateWeek('prev')}
          >
            <ChevronLeft size={24} color="#6B7280" />
          </TouchableOpacity>
          
          <Text style={styles.weekRange}>{getWeekRange()}</Text>
          
          <TouchableOpacity 
            style={styles.navButton}
            onPress={() => navigateWeek('next')}
            disabled={currentWeekStart >= new Date()}
          >
            <ChevronRight size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Календарь питания */}
        <View style={styles.calendarCard}>
          <Text style={styles.sectionTitle}>Дневник питания</Text>
          {weeklyData.map((day, index) => (
            <View key={day.date} style={styles.dayItem}>
              <View style={styles.dayHeader}>
                <View style={styles.dayInfo}>
                  <Text style={styles.dayName}>{getDayName(day.date)}</Text>
                  <Text style={styles.dayDate}>
                    {new Date(day.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                  </Text>
                </View>
                <View style={styles.calorieInfo}>
                  <Text style={[styles.calorieValue, { color: getCalorieColor(day.calories) }]}>
                    {Math.round(day.calories)} ккал
                  </Text>
                  <Text style={styles.calorieStatus}>
                    {getCalorieStatus(day.calories)}
                  </Text>
                </View>
              </View>

              {day.calories > 0 && (
                <View style={styles.macroBar}>
                  <View style={styles.macroItem}>
                    <Text style={styles.macroLabel}>Б</Text>
                    <Text style={styles.macroValue}>{Math.round(day.protein)}г</Text>
                  </View>
                  <View style={styles.macroItem}>
                    <Text style={styles.macroLabel}>Ж</Text>
                    <Text style={styles.macroValue}>{Math.round(day.fat)}г</Text>
                  </View>
                  <View style={styles.macroItem}>
                    <Text style={styles.macroLabel}>У</Text>
                    <Text style={styles.macroValue}>{Math.round(day.carbs)}г</Text>
                  </View>
                  <View style={styles.macroItem}>
                    <Text style={styles.macroLabel}>Продуктов</Text>
                    <Text style={styles.macroValue}>{day.products.length}</Text>
                  </View>
                </View>
              )}

              {day.products.length > 0 && (
                <View style={styles.productsList}>
                  {day.products.slice(0, 3).map((product, idx) => (
                    <Text key={idx} style={styles.productItem}>
                      • {product.name} ({product.amount}г)
                    </Text>
                  ))}
                  {day.products.length > 3 && (
                    <Text style={styles.moreProducts}>
                      и ещё {day.products.length - 3} продуктов...
                    </Text>
                  )}
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Рекомендации */}
        <View style={styles.recommendationsCard}>
          <Text style={styles.sectionTitle}>Рекомендации</Text>
          <View style={styles.recommendation}>
            <Text style={styles.recommendationText}>
              {weeklyStats.daysLogged < 7 
                ? '📝 Заполняйте дневник питания каждый день для получения точной статистики'
                : weeklyStats.goalDays < 5
                ? '⚖️ Старайтесь придерживаться нормы калорий (1500-2500 ккал в день)'
                : '✅ Отличная работа! Продолжайте в том же духе'
              }
            </Text>
          </View>
        </View>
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
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 10,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  weeklyStatsCard: {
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
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  weekNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  navButton: {
    padding: 5,
  },
  weekRange: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  calendarCard: {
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
  dayItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 15,
    marginBottom: 15,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dayInfo: {
    flex: 1,
  },
  dayName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  dayDate: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  calorieInfo: {
    alignItems: 'flex-end',
  },
  calorieValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  calorieStatus: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  macroBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  macroItem: {
    alignItems: 'center',
  },
  macroLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  macroValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 2,
  },
  productsList: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 10,
  },
  productItem: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 2,
  },
  moreProducts: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
    marginTop: 5,
  },
  recommendationsCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  recommendation: {
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 15,
  },
  recommendationText: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 24,
  },
});