import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePreventRemove } from '@react-navigation/native';
import { useExpenses } from '../context/ExpensesContext';
import { categories } from '../data/categories';
import { uploadReceipt } from '../services/cloudinary';
import { useReceiptPicker } from '../hooks/useReceiptPicker';
import BluetoothAmountReader from '../components/BluetoothAmountReader';

export default function NewExpenseModal({ navigation }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Comida');
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [closeAfterUpload, setCloseAfterUpload] = useState(false);
  const { addExpense } = useExpenses();
  const { receiptUri, isProcessing, takePhoto, pickFromGallery, removeReceipt } = useReceiptPicker();
  const isUploadingRef = useRef(false);

  usePreventRemove(isUploading, () => {});

  useEffect(() => {
    if (closeAfterUpload && !isUploading) {
      setCloseAfterUpload(false);
      navigation.goBack();
    }
  }, [closeAfterUpload, isUploading, navigation]);

  function updateUploading(value) {
    isUploadingRef.current = value;
    setIsUploading(value);
  }

  function saveExpense(expense, receiptUrl, deferClose = false) {
    addExpense({ ...expense, receiptUrl });
    Alert.alert('Gasto guardado', 'El gasto se registró correctamente.');
    setTitle('');
    setAmount('');
    setNotes('');
    setSelectedCategory('Comida');
    setError('');
    removeReceipt();
    updateUploading(false);
    if (deferClose) {
      setCloseAfterUpload(true);
    } else {
      navigation.goBack();
    }
  }

  async function submitExpense() {
    if (isUploadingRef.current) return;

    const numericAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Completa el concepto y un importe mayor que cero.');
      return;
    }

    const expense = {
      title: title.trim(),
      amount: numericAmount,
      category: selectedCategory,
      notes: notes.trim(),
    };

    if (!receiptUri) {
      saveExpense(expense, null);
      return;
    }

    updateUploading(true);
    try {
      const receiptUrl = await uploadReceipt(receiptUri);
      saveExpense(expense, receiptUrl, true);
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : String(uploadError);
      Alert.alert(
        'No se pudo subir el comprobante',
        `Revisá tu conexión. ${message}`,
        [
          { text: 'Reintentar', onPress: () => { void submitExpense(); } },
          { text: 'Guardar sin comprobante', onPress: () => saveExpense(expense, null) },
          { text: 'Cancelar', style: 'cancel' },
        ],
      );
    } finally {
      updateUploading(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.eyebrow}>NUEVO MOVIMIENTO</Text>
      <Text style={styles.heading}>Anota un gasto.</Text>
      <Text style={styles.subtitle}>Un registro simple para tener tus cuentas claras.</Text>

      <View style={styles.amountPanel}>
        <Text style={styles.labelLight}>Monto</Text>
        <View style={styles.amountLine}>
          <Text style={styles.currency}>$</Text>
          <TextInput
            accessibilityLabel="Monto"
            style={styles.amountInput}
            placeholder="0"
            placeholderTextColor="#B7C5BC"
            value={amount}
            onChangeText={(value) => {
              setAmount(value.replace(/[^0-9]/g, ''));
              setError('');
            }}
            keyboardType="numeric"
            maxLength={9}
          />
        </View>
        <Text style={styles.currencyNote}>Pesos argentinos · ARS</Text>
      </View>
      <BluetoothAmountReader onAmount={(value) => setAmount(String(value))} />

      <Text style={styles.label}>Nombre del gasto</Text>
      <TextInput
        accessibilityLabel="Nombre del gasto"
        style={styles.input}
        placeholder="Ej. Supermercado"
        placeholderTextColor="#929C96"
        value={title}
        onChangeText={(value) => {
          setTitle(value);
          setError('');
        }}
        maxLength={48}
        returnKeyType="done"
      />

      <Text style={[styles.label, styles.notesLabel]}>Notas (opcional)</Text>
      <TextInput
        accessibilityLabel="Notas"
        style={[styles.input, styles.notesInput]}
        placeholder="Agregá un detalle (opcional)"
        placeholderTextColor="#929C96"
        value={notes}
        onChangeText={setNotes}
        maxLength={120}
        multiline
        textAlignVertical="top"
      />

      <Text style={[styles.label, styles.receiptLabel]}>Comprobante (opcional)</Text>
      {isProcessing ? (
        <View style={styles.processing}>
          <ActivityIndicator color="#7052C8" />
          <Text style={styles.processingText}>Optimizando imagen…</Text>
        </View>
      ) : receiptUri ? (
        <View>
          <Image source={{ uri: receiptUri }} style={styles.receiptPreview} />
          <View style={styles.receiptActions}>
            <Pressable accessibilityRole="button" style={styles.receiptButton} onPress={takePhoto}>
              <Text style={styles.receiptButtonText}>Volver a tomar</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={styles.receiptButton} onPress={removeReceipt}>
              <Text style={styles.receiptButtonText}>Quitar</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.receiptActions}>
          <Pressable accessibilityRole="button" style={styles.receiptButton} onPress={takePhoto}>
            <Text style={styles.receiptButtonText}>📷 Fotografiar comprobante</Text>
          </Pressable>
          <Pressable accessibilityRole="button" style={styles.receiptButton} onPress={pickFromGallery}>
            <Text style={styles.receiptButtonText}>🖼️ Elegir de la galería</Text>
          </Pressable>
        </View>
      )}

      <Text style={[styles.label, styles.categoryLabel]}>Categoría</Text>
      <View style={styles.categoryGrid}>
        {categories.map((category) => {
          const active = selectedCategory === category.name;
          return (
            <Pressable
              key={category.name}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setSelectedCategory(category.name)}
              style={[styles.category, active && styles.activeCategory, active && { borderColor: category.color }]}
            >
              <View style={[styles.categorySymbol, { backgroundColor: category.background }]}>
                <Ionicons name={category.icon} size={17} color={category.color} />
              </View>
              <Text style={[styles.categoryText, active && styles.activeCategoryText]}>{category.name}</Text>
            </Pressable>
          );
        })}
      </View>

      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isUploading }}
        disabled={isUploading}
        style={[styles.saveButton, isUploading && styles.disabledSaveButton]}
        onPress={submitExpense}
      >
        {isUploading ? (
          <View style={styles.uploadingContent}>
            <ActivityIndicator color="#FFFFFF" />
            <Text style={styles.saveButtonText}>Subiendo comprobante…</Text>
          </View>
        ) : (
          <>
            <Text style={styles.saveButtonText}>Guardar</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          </>
        )}
      </Pressable>
      <Text style={styles.footnote}>Los datos de esta versión son temporales y se reinician al cerrar la app.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 30,
  },
  eyebrow: {
    color: '#66736D',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heading: {
    marginTop: 7,
    color: '#182721',
    fontSize: 29,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 5,
    color: '#78827D',
    fontSize: 13,
  },
  amountPanel: {
    minHeight: 150,
    marginTop: 23,
    marginBottom: 23,
    padding: 18,
    borderRadius: 17,
    backgroundColor: '#203C34',
    justifyContent: 'center',
  },
  labelLight: {
    color: '#C3D3C8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  amountLine: {
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  currency: {
    marginRight: 7,
    color: '#D8F17F',
    fontSize: 27,
    fontWeight: '700',
  },
  amountInput: {
    minWidth: 120,
    padding: 0,
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '800',
  },
  currencyNote: {
    marginTop: 2,
    color: '#C3D3C8',
    fontSize: 11,
  },
  label: {
    marginBottom: 8,
    color: '#34443C',
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#DDE3DD',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    color: '#182721',
    fontSize: 14,
  },
  categoryLabel: {
    marginTop: 20,
  },
  notesLabel: {
    marginTop: 20,
  },
  notesInput: {
    minHeight: 84,
    paddingTop: 12,
  },
  receiptLabel: {
    marginTop: 20,
  },
  receiptActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  receiptButton: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#DDE3DD',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptButtonText: {
    color: '#34443C',
    fontSize: 12,
    fontWeight: '700',
  },
  receiptPreview: {
    width: '100%',
    height: 200,
    marginBottom: 9,
    borderRadius: 12,
    backgroundColor: '#E8ECE8',
  },
  processing: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  processingText: {
    color: '#59665F',
    fontSize: 12,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  category: {
    width: '31%',
    minHeight: 73,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E2E7E2',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  activeCategory: {
    backgroundColor: '#FFFFFF',
  },
  categorySymbol: {
    width: 27,
    height: 27,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryText: {
    color: '#59665F',
    fontSize: 10,
    fontWeight: '600',
  },
  activeCategoryText: {
    color: '#182721',
    fontWeight: '800',
  },
  error: {
    marginTop: 14,
    color: '#B74242',
    fontSize: 12,
  },
  saveButton: {
    minHeight: 52,
    marginTop: 22,
    paddingHorizontal: 17,
    borderRadius: 13,
    backgroundColor: '#7052C8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  disabledSaveButton: {
    opacity: 0.75,
  },
  uploadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  footnote: {
    marginTop: 12,
    color: '#78827D',
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
  },
});