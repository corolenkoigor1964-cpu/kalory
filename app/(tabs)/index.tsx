import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Plus, Target, TrendingUp, Clock, Search } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Product {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  amount: number;
  timestamp: Date;
}

interface DailyStats {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

const DAILY_GOALS = {
  calories: 2000,
  protein: 150,
  carbs: 250,
  fat: 65,
};

const PRODUCTS_DATABASE = [
  { name: 'Рис отварной', calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { name: 'Куриная грудка', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: 'Яблоко', calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
  { name: 'Банан', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { name: 'Овсянка', calories: 68, protein: 2.4, carbs: 12, fat: 1.4 },
  { name: 'Творог 5%', calories: 121, protein: 16, carbs: 3, fat: 5 },
  { name: 'Молоко 2.5%', calories: 52, protein: 2.8, carbs: 4.7, fat: 2.5 },
  { name: 'Хлеб черный', calories: 259, protein: 6.6, carbs: 40, fat: 7.4 },
  { name: 'Картофель отварной', calories: 82, protein: 2, carbs: 17, fat: 0.1 },
  { name: 'Говядина', calories: 187, protein: 18.9, carbs: 0, fat: 12.4 },
];

export default function HomeScreen() {
  const [dailyStats, setDailyStats] = useState<DailyStats>({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  });
  const [todayProducts, setTodayProducts] = useState<Product[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [amount, setAmount] = useState('100');

  useEffect(() => {
    loadTodayData();
  }, []);

  const loadTodayData = async () => {
    try {
      const today = new Date().toDateString();
      const stored = await AsyncStorage.getItem(`daily_${today}`);
      if (stored) {
        const data = JSON.parse(stored);
        // Convert timestamp strings back to Date objects
        const productsWithDates = data.map((product: any) => ({
          ...product,
          timestamp: new Date(product.timestamp)
        }));
        setTodayProducts(productsWithDates);
        calculateStats(productsWithDates);
      }
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
    }
  };

  const calculateStats = (products: Product[]) => {
    const stats = products.reduce(
      (acc, product) => ({
        calories: acc.calories + (product.calories * product.amount) / 100,
        protein: acc.protein + (product.protein * product.amount) / 100,
        carbs: acc.carbs + (product.carbs * product.amount) / 100,
        fat: acc.fat + (product.fat * product.amount) / 100,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
    setDailyStats(stats);
  };

  const addProduct = async () => {
    if (!selectedProduct || !amount) return;

    const newProduct: Product = {
      id: Date.now().toString(),
      name: selectedProduct.name,
      calories: selectedProduct.calories,
      protein: selectedProduct.protein,
      carbs: selectedProduct.carbs,
      fat: selectedProduct.fat,
      amount: parseInt(amount),
      timestamp: new Date(),
    };

    const updatedProducts = [...todayProducts, newProduct];
    setTodayProducts(updatedProducts);
    calculateStats(updatedProducts);

    // Сохранить в AsyncStorage
    try {
      const today = new Date().toDateString();
      await AsyncStorage.setItem(`daily_${today}`, JSON.stringify(updatedProducts));
    } catch (error) {
      console.error('Ошибка сохранения:', error);
    }

    setModalVisible(false);
    setSelectedProduct(null);
    setAmount('100');
    setSearchQuery('');
  };

  const filteredProducts = PRODUCTS_DATABASE.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getProgressColor = (current: number, goal: number) => {
    const percentage = (current / goal) * 100;
    if (percentage < 50) return '#EF4444';
    if (percentage < 80) return '#F59E0B';
    return '#10B981';
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#4F46E5', '#7C3AED']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Счетчик калорий</Text>
        <Text style={styles.headerSubtitle}>Сегодня, {new Date().toLocaleDateString('ru-RU')}</Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Статистика */}
        <View style={styles.statsContainer}>
          <View style={styles.mainStat}>
            <Target size={24} color="#4F46E5" />
            <Text style={styles.statValue}>
              {Math.round(dailyStats.calories)} / {DAILY_GOALS.calories}
            </Text>
            <Text style={styles.statLabel}>Калории</Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min((dailyStats.calories / DAILY_GOALS.calories) * 100, 100)}%`,
                    backgroundColor: getProgressColor(dailyStats.calories, DAILY_GOALS.calories),
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.macroStats}>
            <View style={styles.macroItem}>
              <Text style={styles.macroValue}>{Math.round(dailyStats.protein)}г</Text>
              <Text style={styles.macroLabel}>Белки</Text>
            </View>
            <View style={styles.macroItem}>
              <Text style={styles.macroValue}>{Math.round(dailyStats.carbs)}г</Text>
              <Text style={styles.macroLabel}>Углеводы</Text>
            </View>
            <View style={styles.macroItem}>
              <Text style={styles.macroValue}>{Math.round(dailyStats.fat)}г</Text>
              <Text style={styles.macroLabel}>Жиры</Text>
            </View>
          </View>
        </View>

        {/* Кнопка добавления */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Plus size={24} color="white" />
          <Text style={styles.addButtonText}>Добавить продукт</Text>
        </TouchableOpacity>

        {/* Список продуктов за сегодня */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Сегодня съедено</Text>
          {todayProducts.length === 0 ? (
            <Text style={styles.emptyText}>Пока ничего не добавлено</Text>
          ) : (
            todayProducts.map((product) => (
              <View key={product.id} style={styles.productItem}>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.productDetails}>
                    {product.amount}г • {Math.round((product.calories * product.amount) / 100)} ккал
                  </Text>
                </View>
                <Text style={styles.productTime}>
                  {product.timestamp.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Модальное окно добавления продукта */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Добавить продукт</Text>

            <View style={styles.searchContainer}>
              <Search size={20} color="#6B7280" />
              <TextInput
                style={styles.searchInput}
                placeholder="Поиск продукта..."
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <ScrollView style={styles.productsList}>
              {filteredProducts.map((product, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.productOption,
                    selectedProduct?.name === product.name && styles.productOptionSelected,
                  ]}
                  onPress={() => setSelectedProduct(product)}
                >
                  <Text style={styles.productOptionName}>{product.name}</Text>
                  <Text style={styles.productOptionInfo}>
                    {product.calories} ккал на 100г
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {selectedProduct && (
              <View style={styles.amountContainer}>
                <Text style={styles.amountLabel}>Количество (г):</Text>
                <TextInput
                  style={styles.amountInput}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  placeholder="100"
                />
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setModalVisible(false);
                  setSelectedProduct(null);
                  setAmount('100');
                  setSearchQuery('');
                }}
              >
                <Text style={styles.cancelButtonText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addProductButton, !selectedProduct && styles.addProductButtonDisabled]}
                onPress={addProduct}
                disabled={!selectedProduct}
              >
                <Text style={styles.addProductButtonText}>Добавить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statsContainer: {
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
  mainStat: {
    alignItems: 'center',
    marginBottom: 20,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 10,
  },
  statLabel: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 5,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginTop: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  macroStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  macroItem: {
    alignItems: 'center',
  },
  macroValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  macroLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 5,
  },
  addButton: {
    backgroundColor: '#4F46E5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  section: {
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  productItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  productDetails: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  productTime: {
    fontSize: 14,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingLeft: 10,
    fontSize: 16,
  },
  productsList: {
    maxHeight: 200,
  },
  productOption: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#F9FAFB',
  },
  productOptionSelected: {
    backgroundColor: '#EEF2FF',
    borderWidth: 2,
    borderColor: '#4F46E5',
  },
  productOptionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  productOptionInfo: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  amountContainer: {
    marginVertical: 20,
  },
  amountLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 10,
  },
  amountInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 10,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600',
  },
  addProductButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 10,
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    alignItems: 'center',
  },
  addProductButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  addProductButtonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
});