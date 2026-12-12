import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import CategoryBadge from '../components/CategoryBadge';
import { useExpenses } from '../context/ExpensesContext';
import { formatCurrency, formatDate } from '../data/categories';
import { useReceiptPicker } from '../hooks/useReceiptPicker';
import { getReceiptThumbnail, uploadReceipt } from '../services/cloudinary';

export default function ExpenseDetailScreen({ route, navigation }) {
  const { expenses, removeExpense, updateExpenseReceipt } = useExpenses();
  const { receiptUri, isProcessing, takePhoto, pickFromGallery, removeReceipt } = useReceiptPicker();
  const [isUploading, setIsUploading] = useState(false);
  const [isReceiptLoading, setIsReceiptLoading] = useState(false);
  const [hasReceiptError, setHasReceiptError] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const isUploadingRef = useRef(false);
  const handledReceiptUriRef = useRef(null);
  const expense = expenses.find((item) => item.id === route.params?.expenseId);
  const isReceiptActionDisabled = isProcessing || isUploading;

  async function uploadSelectedReceipt(uri) {
    if (isUploadingRef.current || !expense) return;

    isUploadingRef.current = true;
    setIsUploading(true);
    try {
      const receiptUrl = await uploadReceipt(uri);
      setHasReceiptError(false);
      updateExpenseReceipt(expense.id, receiptUrl);
      removeReceipt();
      handledReceiptUriRef.current = null;
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : String(uploadError);
      Alert.alert(
        'No se pudo subir el comprobante',
        `Revisá tu conexión. ${message}`,
        [
          { text: 'Reintentar', onPress: () => { void uploadSelectedReceipt(uri); } },
          {
            text: 'Cancelar',
            style: 'cancel',
            onPress: () => {
              removeReceipt();
              handledReceiptUriRef.current = null;
            },
          },
        ],
      );
    } finally {
      isUploadingRef.current = false;
      setIsUploading(false);
    }
  }

  useEffect(() => {
    if (!receiptUri || handledReceiptUriRef.current === receiptUri) return;

    handledReceiptUriRef.current = receiptUri;
    void uploadSelectedReceipt(receiptUri);
  }, [receiptUri]);

  function chooseReceiptSource() {
    Alert.alert(
      'Comprobante',
      'Elegí de dónde obtener la imagen.',
      [
        { text: 'Cámara', onPress: () => { void takePhoto(); } },
        { text: 'Galería', onPress: () => { void pickFromGallery(); } },
        { text: 'Cancelar', style: 'cancel' },
      ],
    );
  }

  function confirmReceiptRemoval() {
    Alert.alert(
      'Quitar comprobante',
      '¿Seguro que querés quitar el comprobante de este gasto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Quitar',
          style: 'destructive',
          onPress: () => {
            // La imagen queda en Cloudinary: borrarla requiere una carga firmada desde un servidor.
            updateExpenseReceipt(expense.id, null);
            setIsViewerOpen(false);
          },
        },
      ],
    );
  }

  useEffect(() => {
    setHasReceiptError(false);
    setIsReceiptLoading(false);
  }, [expense?.receiptUrl]);

  if (!expense) {
    return (
      <View style={styles.container}>
        <Text style={styles.notFound}>Gasto no encontrado</Text>
        <Pressable accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  function confirmRemoval() {
    Alert.alert(
      'Eliminar gasto',
      `¿Seguro que querés eliminar "${expense.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            removeExpense(expense.id);
            navigation.goBack();
          },
        },
      ],
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <CategoryBadge category={expense.category} size={26} containerSize={58} />
        <Text style={styles.title}>{expense.title}</Text>
        <Text style={styles.amount}>{formatCurrency(expense.amount)}</Text>
        <View style={styles.separator} />
        <Text style={styles.label}>Categoría</Text>
        <Text style={styles.value}>{expense.category}</Text>
        <Text style={styles.label}>Fecha</Text>
        <Text style={styles.value}>{formatDate(expense.createdAt)}</Text>
        <Text style={styles.label}>Notas</Text>
        <Text style={styles.value}>{expense.notes || 'Sin notas'}</Text>
        <Text style={styles.label}>Comprobante</Text>
        {expense.receiptUrl ? (
          <View style={styles.receiptFrame}>
            {hasReceiptError ? (
              <Text style={styles.receiptError}>No se pudo cargar el comprobante</Text>
            ) : (
              <Pressable
                accessibilityRole="imagebutton"
                accessibilityLabel="Ver comprobante en pantalla completa"
                onPress={() => setIsViewerOpen(true)}
                style={styles.receiptPressable}
              >
                <Image
                  source={{ uri: getReceiptThumbnail(expense.receiptUrl, 800) }}
                  resizeMode="cover"
                  style={styles.receiptImage}
                  onLoadStart={() => {
                    setHasReceiptError(false);
                    setIsReceiptLoading(true);
                  }}
                  onLoadEnd={() => setIsReceiptLoading(false)}
                  onError={() => {
                    setIsReceiptLoading(false);
                    setHasReceiptError(true);
                  }}
                />
              </Pressable>
            )}
            {isReceiptLoading && !hasReceiptError ? (
              <ActivityIndicator color="#7052C8" size="large" style={styles.receiptLoader} />
            ) : null}
          </View>
        ) : (
          <Text style={styles.emptyReceipt}>Sin comprobante</Text>
        )}
        {isUploading ? (
          <View style={styles.receiptUploading}>
            <ActivityIndicator color="#7052C8" />
            <Text style={styles.receiptUploadingText}>Subiendo comprobante…</Text>
          </View>
        ) : null}
        <View style={styles.receiptActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isReceiptActionDisabled }}
            disabled={isReceiptActionDisabled}
            onPress={chooseReceiptSource}
            style={[styles.receiptButton, isReceiptActionDisabled && styles.disabledReceiptButton]}
          >
            <Text style={styles.receiptButtonText}>
              {expense.receiptUrl ? 'Cambiar comprobante' : 'Agregar comprobante'}
            </Text>
          </Pressable>
          {expense.receiptUrl ? (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isReceiptActionDisabled }}
              disabled={isReceiptActionDisabled}
              onPress={confirmReceiptRemoval}
              style={[styles.receiptButton, styles.removeReceiptButton, isReceiptActionDisabled && styles.disabledReceiptButton]}
            >
              <Text style={[styles.receiptButtonText, styles.removeReceiptButtonText]}>Quitar comprobante</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
      <Pressable accessibilityRole="button" onPress={confirmRemoval} style={styles.deleteButton}>
        <Text style={styles.backText}>Eliminar</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backText}>Volver</Text>
      </Pressable>
      {expense.receiptUrl ? (
        <Modal
          visible={isViewerOpen}
          animationType="fade"
          onRequestClose={() => setIsViewerOpen(false)}
        >
          <View style={styles.viewer}>
            <Image
              accessibilityLabel="Comprobante en tamaño original"
              source={{ uri: expense.receiptUrl }}
              resizeMode="contain"
              style={styles.viewerImage}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => setIsViewerOpen(false)}
              style={styles.closeButton}
            >
              <Text style={styles.backText}>Cerrar</Text>
            </Pressable>
          </View>
        </Modal>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 22,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 22,
  },
  card: {
    padding: 22,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'flex-start',
  },
  title: {
    marginTop: 17,
    color: '#182721',
    fontSize: 22,
    fontWeight: '800',
  },
  amount: {
    marginTop: 7,
    color: '#203C34',
    fontSize: 28,
    fontWeight: '800',
  },
  separator: {
    width: '100%',
    marginVertical: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#DDE3DD',
  },
  label: {
    marginTop: 12,
    color: '#78827D',
    fontSize: 11,
  },
  value: {
    marginTop: 4,
    color: '#182721',
    fontSize: 15,
    fontWeight: '700',
  },
  receiptFrame: {
    width: '100%',
    height: 260,
    marginTop: 8,
    borderRadius: 13,
    overflow: 'hidden',
    backgroundColor: '#E4E9E4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptPressable: {
    width: '100%',
    height: '100%',
  },
  receiptImage: {
    width: '100%',
    height: '100%',
  },
  receiptLoader: {
    position: 'absolute',
  },
  receiptError: {
    paddingHorizontal: 16,
    color: '#B42318',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyReceipt: {
    marginTop: 4,
    color: '#78827D',
    fontSize: 15,
  },
  receiptActions: {
    width: '100%',
    gap: 10,
    marginTop: 12,
  },
  receiptButton: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#7052C8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeReceiptButton: {
    borderWidth: 1,
    borderColor: '#B42318',
    backgroundColor: '#FFFFFF',
  },
  receiptButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  removeReceiptButtonText: {
    color: '#B42318',
  },
  disabledReceiptButton: {
    opacity: 0.5,
  },
  receiptUploading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 12,
  },
  receiptUploadingText: {
    color: '#7052C8',
    fontSize: 14,
    fontWeight: '700',
  },
  notFound: {
    color: '#182721',
    fontSize: 18,
    fontWeight: '700',
  },
  backButton: {
    minHeight: 48,
    marginTop: 20,
    borderRadius: 13,
    backgroundColor: '#7052C8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    minHeight: 48,
    marginTop: 12,
    borderRadius: 13,
    backgroundColor: '#B42318',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  viewer: {
    flex: 1,
    padding: 22,
    backgroundColor: '#000000',
  },
  viewerImage: {
    flex: 1,
    width: '100%',
  },
  closeButton: {
    minHeight: 48,
    marginTop: 16,
    borderRadius: 13,
    backgroundColor: '#7052C8',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
