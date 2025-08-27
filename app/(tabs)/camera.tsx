import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { Camera, FlipHorizontal, Zap, X, CircleCheck as CheckCircle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function CameraScreen() {
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Camera size={80} color="#4F46E5" />
        <Text style={styles.permissionTitle}>Доступ к камере</Text>
        <Text style={styles.permissionText}>
          Для распознавания продуктов нужен доступ к камере
        </Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>Разрешить доступ</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
        });
        if (photo) {
          setPhoto(photo.uri);
          analyzePhoto(photo.uri);
        }
      } catch (error) {
        console.error('Ошибка при создании фото:', error);
        Alert.alert('Ошибка', 'Не удалось сделать фото');
      }
    }
  };

  const analyzePhoto = async (photoUri: string) => {
    setAnalyzing(true);
    
    // Симуляция анализа изображения
    // В реальном приложении здесь будет вызов API для распознавания
    setTimeout(() => {
      const mockResults = [
        {
          name: 'Яблоко',
          confidence: 0.95,
          calories: 52,
          protein: 0.3,
          carbs: 14,
          fat: 0.2,
          description: 'Красное яблоко, примерно 150г'
        },
        {
          name: 'Банан',
          confidence: 0.78,
          calories: 89,
          protein: 1.1,
          carbs: 23,
          fat: 0.3,
          description: 'Спелый банан, примерно 120г'
        }
      ];
      
      setResults(mockResults);
      setAnalyzing(false);
      setShowResults(true);
    }, 2000);
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const retakePhoto = () => {
    setPhoto(null);
    setResults([]);
    setShowResults(false);
    setAnalyzing(false);
  };

  const addToFood = (product: any) => {
    Alert.alert(
      'Добавить в дневник',
      `Добавить ${product.name} (${product.description}) в дневник питания?`,
      [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Добавить', onPress: () => {
          // Здесь будет логика добавления в дневник
          Alert.alert('Успешно', 'Продукт добавлен в дневник питания');
          retakePhoto();
        }}
      ]
    );
  };

  if (photo && !analyzing && !showResults) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.photoContainer}>
          <Image source={{ uri: photo }} style={styles.photoPreview} />
          <View style={styles.photoActions}>
            <TouchableOpacity style={styles.retakeButton} onPress={retakePhoto}>
              <X size={24} color="white" />
              <Text style={styles.actionButtonText}>Переснять</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.analyzeButton} onPress={() => analyzePhoto(photo)}>
              <Zap size={24} color="white" />
              <Text style={styles.actionButtonText}>Анализировать</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['rgba(79, 70, 229, 0.9)', 'rgba(124, 58, 237, 0.9)']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Распознавание продуктов</Text>
        <Text style={styles.headerSubtitle}>Наведите камеру на продукт</Text>
      </LinearGradient>

      {photo ? (
        <View style={styles.photoContainer}>
          <Image source={{ uri: photo }} style={styles.photoPreview} />
          
          {analyzing && (
            <View style={styles.analyzingOverlay}>
              <LinearGradient
                colors={['rgba(0, 0, 0, 0.7)', 'rgba(0, 0, 0, 0.5)']}
                style={styles.analyzingContainer}
              >
                <Zap size={40} color="#4F46E5" />
                <Text style={styles.analyzingText}>Анализируем продукт...</Text>
                <Text style={styles.analyzingSubtext}>Это может занять несколько секунд</Text>
              </LinearGradient>
            </View>
          )}

          <View style={styles.photoActions}>
            <TouchableOpacity style={styles.retakeButton} onPress={retakePhoto}>
              <X size={24} color="white" />
              <Text style={styles.actionButtonText}>Переснять</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={facing}
          >
            <View style={styles.cameraOverlay}>
              <View style={styles.focusFrame} />
              
              <View style={styles.cameraControls}>
                <TouchableOpacity
                  style={styles.flipButton}
                  onPress={toggleCameraFacing}
                >
                  <FlipHorizontal size={24} color="white" />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.captureButton}
                  onPress={takePicture}
                >
                  <View style={styles.captureButtonInner} />
                </TouchableOpacity>
                
                <View style={styles.placeholder} />
              </View>
            </View>
          </CameraView>
        </View>
      )}

      {/* Модальное окно с результатами */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showResults}
        onRequestClose={() => setShowResults(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Результаты распознавания</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => {
                  setShowResults(false);
                  retakePhoto();
                }}
              >
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.resultsList}>
              {results.map((result, index) => (
                <View key={index} style={styles.resultItem}>
                  <View style={styles.resultHeader}>
                    <Text style={styles.resultName}>{result.name}</Text>
                    <Text style={styles.resultConfidence}>
                      {Math.round(result.confidence * 100)}% уверенности
                    </Text>
                  </View>
                  
                  <Text style={styles.resultDescription}>{result.description}</Text>
                  
                  <View style={styles.nutritionInfo}>
                    <View style={styles.nutritionItem}>
                      <Text style={styles.nutritionValue}>{result.calories}</Text>
                      <Text style={styles.nutritionLabel}>ккал</Text>
                    </View>
                    <View style={styles.nutritionItem}>
                      <Text style={styles.nutritionValue}>{result.protein}г</Text>
                      <Text style={styles.nutritionLabel}>белки</Text>
                    </View>
                    <View style={styles.nutritionItem}>
                      <Text style={styles.nutritionValue}>{result.carbs}г</Text>
                      <Text style={styles.nutritionLabel}>углеводы</Text>
                    </View>
                    <View style={styles.nutritionItem}>
                      <Text style={styles.nutritionValue}>{result.fat}г</Text>
                      <Text style={styles.nutritionLabel}>жиры</Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => addToFood(result)}
                  >
                    <CheckCircle size={20} color="white" />
                    <Text style={styles.addButtonText}>Добавить в дневник</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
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
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F9FAFB',
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 20,
    marginBottom: 10,
  },
  permissionText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 30,
  },
  permissionButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 12,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 50,
  },
  focusFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#4F46E5',
    borderRadius: 20,
    backgroundColor: 'transparent',
    marginTop: 100,
  },
  cameraControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 50,
  },
  flipButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 15,
    borderRadius: 50,
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: 'white',
  },
  placeholder: {
    width: 54,
    height: 54,
  },
  photoContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  photoPreview: {
    flex: 1,
    width: '100%',
  },
  analyzingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  analyzingContainer: {
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
  },
  analyzingText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 15,
  },
  analyzingSubtext: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 5,
    textAlign: 'center',
  },
  photoActions: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 30,
  },
  retakeButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  analyzeButton: {
    backgroundColor: 'rgba(79, 70, 229, 0.9)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  closeButton: {
    padding: 5,
  },
  resultsList: {
    maxHeight: 400,
  },
  resultItem: {
    backgroundColor: '#F9FAFB',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  resultName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  resultConfidence: {
    fontSize: 14,
    color: '#4F46E5',
    fontWeight: '600',
  },
  resultDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 15,
  },
  nutritionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});