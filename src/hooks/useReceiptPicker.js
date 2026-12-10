import { useState } from 'react';
import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { getFileSizeKB, optimizeImage } from '../services/receiptImage';

export function useReceiptPicker() {
  const [receiptUri, setReceiptUri] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  function showProcessingError() {
    Alert.alert('No se pudo procesar la foto', 'Probá nuevamente o elegí otra imagen.');
  }

  async function processAsset(asset) {
    setIsProcessing(true);
    try {
      const beforeKB = await getFileSizeKB(asset.uri);
      console.log('Peso del comprobante antes de optimizar:', beforeKB, 'KB');

      const optimized = await optimizeImage(asset.uri, asset.width);
      const afterKB = await getFileSizeKB(optimized.uri);
      console.log('Peso del comprobante después de optimizar:', afterKB, 'KB');
      setReceiptUri(optimized.uri);
    } catch (error) {
      console.error('No se pudo optimizar el comprobante.', error);
      showProcessingError();
    } finally {
      setIsProcessing(false);
    }
  }

  async function pickFromGallery() {
    if (isProcessing) return;

    setIsProcessing(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      });
      if (!result.canceled && result.assets?.[0]) {
        await processAsset(result.assets[0]);
      }
    } catch (error) {
      console.error('No se pudo elegir el comprobante de la galería.', error);
      showProcessingError();
    } finally {
      setIsProcessing(false);
    }
  }

  async function showCameraUnavailable(canAskAgain) {
    Alert.alert(
      'Cámara no disponible',
      'Podés elegir el comprobante desde la galería o guardar el gasto sin foto.'
        + (canAskAgain ? '' : ' Para usar la cámara, habilitala en los ajustes del teléfono.'),
      [
        { text: 'Elegir de la galería', onPress: pickFromGallery },
        ...(!canAskAgain
          ? [{
            text: 'Abrir ajustes',
            onPress: async () => {
              try {
                await Linking.openSettings();
              } catch (error) {
                console.error('No se pudieron abrir los ajustes del teléfono.', error);
                Alert.alert('No se pudieron abrir los ajustes', 'Habilitá el permiso de cámara desde los ajustes del teléfono.');
              }
            },
          }]
          : []),
        { text: 'Cancelar', style: 'cancel' },
      ],
    );
  }

  async function launchCamera() {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 1,
    });
    if (!result.canceled && result.assets?.[0]) {
      await processAsset(result.assets[0]);
    }
  }

  async function requestCameraPermission() {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (permission.granted) {
        await launchCamera();
      } else {
        await showCameraUnavailable(permission.canAskAgain);
      }
    } catch (error) {
      console.error('No se pudo solicitar el permiso de cámara.', error);
      showProcessingError();
    }
  }

  async function takePhoto() {
    if (isProcessing) return;

    try {
      const permission = await ImagePicker.getCameraPermissionsAsync();
      if (permission.granted) {
        await launchCamera();
        return;
      }

      Alert.alert(
        'Permiso de cámara',
        'ExpenseTracker necesita la cámara para fotografiar el comprobante del gasto. La foto se guarda junto al gasto.',
        [
          { text: 'Ahora no', style: 'cancel' },
          { text: 'Continuar', onPress: requestCameraPermission },
        ],
      );
    } catch (error) {
      console.error('No se pudo acceder al permiso de cámara.', error);
      showProcessingError();
    }
  }

  function removeReceipt() {
    setReceiptUri(null);
  }

  return { receiptUri, isProcessing, takePhoto, pickFromGallery, removeReceipt };
}
