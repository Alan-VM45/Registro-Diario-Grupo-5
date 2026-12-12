import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useBluetoothAmount } from '../hooks/useBluetoothAmount';

export default function BluetoothAmountReader({ onAmount }) {
  const [visible, setVisible] = useState(false);
  const {
    isSupported,
    status,
    devices,
    error,
    startScan,
    stopScan,
    readAmount,
  } = useBluetoothAmount();

  function openReader() {
    setVisible(true);
    startScan();
  }

  function closeReader() {
    stopScan();
    setVisible(false);
  }

  async function selectDevice(device) {
    try {
      const amount = await readAmount(device.id);
      onAmount(amount);
      setVisible(false);
      Alert.alert('Monto leído', `Se completó el monto con $${amount} desde ${device.name}.`);
    } catch {
      // El hook guarda y expone el error para mostrarlo dentro del modal.
    }
  }

  if (!isSupported) {
    return <Text style={styles.unsupported}>Lectura por Bluetooth no disponible en este dispositivo</Text>;
  }

  const isBusy = status === 'requesting' || status === 'scanning' || status === 'connecting';
  const statusText = status === 'connecting'
    ? 'Conectando…'
    : status === 'requesting'
      ? 'Preparando Bluetooth…'
      : 'Buscando dispositivos cercanos…';

  return (
    <>
      <Pressable accessibilityRole="button" style={styles.openButton} onPress={openReader}>
        <Text style={styles.openButtonText}>📶 Leer monto por Bluetooth</Text>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={closeReader}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.heading}>Dispositivos cercanos</Text>

            {isBusy ? (
              <View style={styles.statusRow}>
                <ActivityIndicator color="#7052C8" />
                <Text style={styles.statusText}>{statusText}</Text>
              </View>
            ) : null}

            <ScrollView style={styles.deviceList} keyboardShouldPersistTaps="handled">
              {devices.map((device) => (
                <Pressable
                  accessibilityRole="button"
                  key={device.id}
                  style={[styles.device, status === 'connecting' && styles.disabledDevice]}
                  disabled={status === 'connecting'}
                  onPress={() => selectDevice(device)}
                >
                  <View style={styles.deviceInfo}>
                    <Text style={styles.deviceName}>{device.name}</Text>
                    <Text style={styles.deviceId}>ID: {device.id.slice(-8)}</Text>
                  </View>
                  <Text style={styles.signal}>
                    {device.rssi == null ? 'Señal desconocida' : `${device.rssi} dBm`}
                  </Text>
                </Pressable>
              ))}
              {status === 'idle' && devices.length === 0 ? (
                <Text style={styles.empty}>No se encontraron dispositivos. Volvé a buscar.</Text>
              ) : null}
            </ScrollView>

            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

            <View style={styles.actions}>
              <Pressable accessibilityRole="button" style={styles.secondaryButton} onPress={startScan}>
                <Text style={styles.secondaryButtonText}>Volver a buscar</Text>
              </Pressable>
              <Pressable accessibilityRole="button" style={styles.closeButton} onPress={closeReader}>
                <Text style={styles.closeButtonText}>Cerrar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  unsupported: {
    marginTop: 10,
    color: '#78827D',
    fontSize: 12,
  },
  openButton: {
    minHeight: 42,
    marginTop: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#DDE3DD',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  openButtonText: {
    color: '#34443C',
    fontSize: 12,
    fontWeight: '700',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
  },
  sheet: {
    maxHeight: '75%',
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 28,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  heading: {
    marginBottom: 16,
    color: '#182721',
    fontSize: 18,
    fontWeight: '800',
  },
  statusRow: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusText: {
    color: '#59665F',
    fontSize: 13,
  },
  deviceList: {
    flexGrow: 0,
    marginTop: 8,
  },
  device: {
    minHeight: 66,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E8ECE8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  disabledDevice: {
    opacity: 0.55,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    color: '#182721',
    fontSize: 14,
    fontWeight: '700',
  },
  deviceId: {
    marginTop: 4,
    color: '#78827D',
    fontSize: 11,
  },
  signal: {
    color: '#59665F',
    fontSize: 11,
  },
  empty: {
    paddingVertical: 16,
    color: '#78827D',
    fontSize: 13,
  },
  error: {
    marginTop: 12,
    color: '#B74242',
    fontSize: 12,
  },
  actions: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 10,
  },
  secondaryButton: {
    minHeight: 46,
    flex: 1,
    borderWidth: 1,
    borderColor: '#DDE3DD',
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#34443C',
    fontSize: 13,
    fontWeight: '700',
  },
  closeButton: {
    minHeight: 46,
    flex: 1,
    borderRadius: 11,
    backgroundColor: '#7052C8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
