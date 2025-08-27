import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  SafeAreaView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChefHat, Plus, Clock, Users, Flame, CreditCard as Edit, Trash2 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Recipe {
  id: string;
  name: string;
  description: string;
  cookTime: number;
  servings: number;
  ingredients: string[];
  instructions: string[];
  totalCalories: number;
  caloriesPerServing: number;
  createdAt: Date;
}

export default function RecipesScreen() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    cookTime: '',
    servings: '',
    ingredients: '',
    instructions: '',
  });

  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    try {
      const stored = await AsyncStorage.getItem('recipes');
      if (stored) {
        const parsedRecipes = JSON.parse(stored).map((recipe: any) => ({
          ...recipe,
          createdAt: new Date(recipe.createdAt),
        }));
        setRecipes(parsedRecipes);
      }
    } catch (error) {
      console.error('Ошибка загрузки рецептов:', error);
    }
  };

  const saveRecipes = async (updatedRecipes: Recipe[]) => {
    try {
      await AsyncStorage.setItem('recipes', JSON.stringify(updatedRecipes));
    } catch (error) {
      console.error('Ошибка сохранения рецептов:', error);
    }
  };

  const calculateCalories = (ingredientsText: string): number => {
    // Простая оценка калорий на основе ингредиентов
    // В реальном приложении здесь был бы более сложный расчет
    const lines = ingredientsText.split('\n').filter(line => line.trim());
    return lines.length * 50; // Примерно 50 ккал на ингредиент
  };

  const openModal = (recipe?: Recipe) => {
    if (recipe) {
      setEditingRecipe(recipe);
      setFormData({
        name: recipe.name,
        description: recipe.description,
        cookTime: recipe.cookTime.toString(),
        servings: recipe.servings.toString(),
        ingredients: recipe.ingredients.join('\n'),
        instructions: recipe.instructions.join('\n'),
      });
    } else {
      setEditingRecipe(null);
      setFormData({
        name: '',
        description: '',
        cookTime: '',
        servings: '',
        ingredients: '',
        instructions: '',
      });
    }
    setModalVisible(true);
  };

  const saveRecipe = () => {
    if (!formData.name.trim() || !formData.ingredients.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, заполните название и ингредиенты');
      return;
    }

    const totalCalories = calculateCalories(formData.ingredients);
    const servings = parseInt(formData.servings) || 1;
    const caloriesPerServing = Math.round(totalCalories / servings);

    const newRecipe: Recipe = {
      id: editingRecipe ? editingRecipe.id : Date.now().toString(),
      name: formData.name.trim(),
      description: formData.description.trim(),
      cookTime: parseInt(formData.cookTime) || 0,
      servings,
      ingredients: formData.ingredients.split('\n').filter(line => line.trim()),
      instructions: formData.instructions.split('\n').filter(line => line.trim()),
      totalCalories,
      caloriesPerServing,
      createdAt: editingRecipe ? editingRecipe.createdAt : new Date(),
    };

    let updatedRecipes: Recipe[];
    if (editingRecipe) {
      updatedRecipes = recipes.map(recipe => 
        recipe.id === editingRecipe.id ? newRecipe : recipe
      );
    } else {
      updatedRecipes = [newRecipe, ...recipes];
    }

    setRecipes(updatedRecipes);
    saveRecipes(updatedRecipes);
    setModalVisible(false);
  };

  const deleteRecipe = (recipeId: string) => {
    Alert.alert(
      'Удалить рецепт',
      'Вы уверены, что хотите удалить этот рецепт?',
      [
        { text: 'Отмена', style: 'cancel' },
        { 
          text: 'Удалить', 
          style: 'destructive',
          onPress: () => {
            const updatedRecipes = recipes.filter(recipe => recipe.id !== recipeId);
            setRecipes(updatedRecipes);
            saveRecipes(updatedRecipes);
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#10B981', '#059669']}
        style={styles.header}
      >
        <ChefHat size={28} color="white" />
        <Text style={styles.headerTitle}>Мои рецепты</Text>
        <Text style={styles.headerSubtitle}>
          {recipes.length} {recipes.length === 1 ? 'рецепт' : recipes.length < 5 ? 'рецепта' : 'рецептов'}
        </Text>
      </LinearGradient>

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => openModal()}
      >
        <Plus size={24} color="white" />
        <Text style={styles.addButtonText}>Создать рецепт</Text>
      </TouchableOpacity>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {recipes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <ChefHat size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>Пока нет рецептов</Text>
            <Text style={styles.emptyText}>
              Создайте свой первый рецепт и рассчитайте его калорийность
            </Text>
          </View>
        ) : (
          recipes.map((recipe) => (
            <View key={recipe.id} style={styles.recipeCard}>
              <View style={styles.recipeHeader}>
                <View style={styles.recipeTitle}>
                  <Text style={styles.recipeName}>{recipe.name}</Text>
                  {recipe.description ? (
                    <Text style={styles.recipeDescription}>{recipe.description}</Text>
                  ) : null}
                </View>
                <View style={styles.recipeActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => openModal(recipe)}
                  >
                    <Edit size={18} color="#6B7280" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => deleteRecipe(recipe.id)}
                  >
                    <Trash2 size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.recipeInfo}>
                <View style={styles.infoItem}>
                  <Clock size={16} color="#6B7280" />
                  <Text style={styles.infoText}>
                    {recipe.cookTime > 0 ? `${recipe.cookTime} мин` : 'Не указано'}
                  </Text>
                </View>
                <View style={styles.infoItem}>
                  <Users size={16} color="#6B7280" />
                  <Text style={styles.infoText}>{recipe.servings} порций</Text>
                </View>
                <View style={styles.infoItem}>
                  <Flame size={16} color="#F59E0B" />
                  <Text style={styles.infoText}>{recipe.caloriesPerServing} ккал/порция</Text>
                </View>
              </View>

              <View style={styles.nutritionCard}>
                <Text style={styles.nutritionTitle}>Пищевая ценность</Text>
                <View style={styles.nutritionStats}>
                  <View style={styles.nutritionItem}>
                    <Text style={styles.nutritionValue}>{recipe.totalCalories}</Text>
                    <Text style={styles.nutritionLabel}>Всего ккал</Text>
                  </View>
                  <View style={styles.nutritionItem}>
                    <Text style={styles.nutritionValue}>{recipe.caloriesPerServing}</Text>
                    <Text style={styles.nutritionLabel}>ккал/порция</Text>
                  </View>
                  <View style={styles.nutritionItem}>
                    <Text style={styles.nutritionValue}>{recipe.ingredients.length}</Text>
                    <Text style={styles.nutritionLabel}>ингредиентов</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.createdAt}>
                Создан: {recipe.createdAt.toLocaleDateString('ru-RU')}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* Модальное окно создания/редактирования рецепта */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Отмена</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingRecipe ? 'Редактировать рецепт' : 'Новый рецепт'}
            </Text>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveRecipe}
            >
              <Text style={styles.saveButtonText}>Сохранить</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Название рецепта *</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Например: Овсяная каша с фруктами"
                value={formData.name}
                onChangeText={(text) => setFormData({...formData, name: text})}
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Описание</Text>
              <TextInput
                style={[styles.formInput, styles.textArea]}
                placeholder="Краткое описание рецепта..."
                multiline={true}
                numberOfLines={3}
                value={formData.description}
                onChangeText={(text) => setFormData({...formData, description: text})}
              />
            </View>

            <View style={styles.formRow}>
              <View style={styles.formHalf}>
                <Text style={styles.formLabel}>Время (мин)</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="30"
                  keyboardType="numeric"
                  value={formData.cookTime}
                  onChangeText={(text) => setFormData({...formData, cookTime: text})}
                />
              </View>
              <View style={styles.formHalf}>
                <Text style={styles.formLabel}>Порций</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="4"
                  keyboardType="numeric"
                  value={formData.servings}
                  onChangeText={(text) => setFormData({...formData, servings: text})}
                />
              </View>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Ингредиенты * (по одному на строку)</Text>
              <TextInput
                style={[styles.formInput, styles.textArea]}
                placeholder="100г овсянки&#10;200мл молока&#10;1 банан&#10;1 ч.л. меда"
                multiline={true}
                numberOfLines={6}
                value={formData.ingredients}
                onChangeText={(text) => setFormData({...formData, ingredients: text})}
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Инструкции (по одному шагу на строку)</Text>
              <TextInput
                style={[styles.formInput, styles.textArea]}
                placeholder="Довести молоко до кипения&#10;Добавить овсянку и варить 5 минут&#10;Нарезать банан и добавить в кашу&#10;Добавить мед по вкусу"
                multiline={true}
                numberOfLines={6}
                value={formData.instructions}
                onChangeText={(text) => setFormData({...formData, instructions: text})}
              />
            </View>

            <View style={styles.bottomPadding} />
          </ScrollView>
        </SafeAreaView>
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
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 10,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 5,
  },
  addButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 40,
  },
  recipeCard: {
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
  recipeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  recipeTitle: {
    flex: 1,
    marginRight: 10,
  },
  recipeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  recipeDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 5,
  },
  recipeActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 5,
  },
  recipeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 5,
  },
  nutritionCard: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },
  nutritionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 10,
    textAlign: 'center',
  },
  nutritionStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  createdAt: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'right',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  cancelButton: {
    padding: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6B7280',
  },
  saveButton: {
    padding: 8,
  },
  saveButtonText: {
    fontSize: 16,
    color: '#10B981',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  formSection: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  formHalf: {
    flex: 1,
    marginRight: 10,
  },
  bottomPadding: {
    height: 50,
  },
});