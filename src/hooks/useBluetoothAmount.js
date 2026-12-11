import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';
import {
  cancelBluetoothConnection,
  getBluetoothState,
  isBluetoothSupported,
  readAmountFromDevice,
  requestBluetoothPermissions,
  scanDevices,
} from '../services/bluetooth';

const PERMISSION_MESSAGE = 'Sin permiso de Bluetooth. Podés cargar el monto a mano.';

export function useBluetoothAmount() {
  const [isSupported] = useState(isBluetoothSupported);
  const [status, setStatus] = useState('idle');
  const [devices, setDevices] = useState([]);
  const [error, setError] = useState('');
  const stopScanRef = useRef(null);
  const scanTimerRef = useRef(null);
  const activeDeviceIdRef = useRef(null);
  const mountedRef = useRef(true);

  const stopScan = useCallback(() => {
    clearTimeout(scanTimerRef.current);
    scanTimerRef.current = null;
    stopScanRef.current?.();
    stopScanRef.current = null;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(scanTimerRef.current);
      stopScanRef.current?.();
      stopScanRef.current = null;
      if (activeDeviceIdRef.current) {
        cancelBluetoothConnection(activeDeviceIdRef.current).catch((connectionError) => {
          console.warn('No se pudo cerrar la conexión Bluetooth al salir:', connectionError);
        });
      }
    };
  }, []);

  const startScan = useCallback(() => {
    if (!isSupported) {
      setError('Bluetooth no está disponible en este dispositivo');
      setStatus('error');
      return;
    }

    stopScan();
    setDevices([]);
    setError('');
    setStatus('requesting');

    Alert.alert(
      'Usar Bluetooth',
      'ExpenseTracker usa Bluetooth para buscar dispositivos cercanos, como una balanza o un lector, y leer el monto del gasto. No se comparte ningún dato.',
      [
        {
          text: 'Ahora no',
          style: 'cancel',
          onPress: () => {
            if (mountedRef.current) setStatus('idle');
          },
        },
        {
          text: 'Continuar',
          onPress: async () => {
            try {
              const permissionGranted = await requestBluetoothPermissions();
              if (!mountedRef.current) return;
              if (!permissionGranted) {
                setError(PERMISSION_MESSAGE);
                setStatus('error');
                Alert.alert(PERMISSION_MESSAGE, undefined, [
                  { text: 'Ahora no', style: 'cancel' },
                  {
                    text: 'Abrir ajustes',
                    onPress: () => Linking.openSettings().catch(() => {
                      Alert.alert('No se pudieron abrir los ajustes', 'Podés cargar el monto a mano.');
                    }),
                  },
                ]);
                return;
              }

              const bluetoothState = await getBluetoothState();
              if (!mountedRef.current) return;
              if (bluetoothState !== 'PoweredOn') {
                setError('Activá el Bluetooth del teléfono y volvé a intentar.');
                setStatus('error');
                return;
              }

              setStatus('scanning');
              stopScanRef.current = scanDevices((device) => {
                if (!mountedRef.current) return;
                setDevices((currentDevices) => {
                  const updatedDevices = [
                    ...currentDevices.filter((currentDevice) => currentDevice.id !== device.id),
                    device,
                  ];
                  return updatedDevices.sort((first, second) => {
                    if (first.rssi == null) return 1;
                    if (second.rssi == null) return -1;
                    return second.rssi - first.rssi;
                  });
                });
              }, 8000, (scanError) => {
                if (!mountedRef.current) return;
                stopScan();
                setError(scanError.message || 'No se pudieron buscar dispositivos Bluetooth.');
                setStatus('error');
              });
              scanTimerRef.current = setTimeout(() => {
                stopScan();
                if (mountedRef.current) setStatus((currentStatus) => (
                  currentStatus === 'scanning' ? 'idle' : currentStatus
                ));
              }, 8000);
            } catch (permissionOrScanError) {
              if (!mountedRef.current) return;
              setError(permissionOrScanError.message || 'No se pudo iniciar Bluetooth.');
              setStatus('error');
            }
          },
        },
      ],
      { cancelable: false },
    );
  }, [isSupported, stopScan]);

  const readAmount = useCallback(async (deviceId) => {
    stopScan();
    setError('');
    setStatus('connecting');
    activeDeviceIdRef.current = deviceId;

    try {
      const amount = await readAmountFromDevice(deviceId);
      if (mountedRef.current) setStatus('done');
      return amount;
    } catch (readError) {
      const knownErrors = [
        'Bluetooth no está disponible en este dispositivo',
        'Este dispositivo no publica un monto de ExpenseTracker',
        'El dispositivo no envió ningún monto',
        'El dispositivo envió un monto inválido',
      ];
      const message = knownErrors.includes(readError.message)
        ? readError.message
        : 'No se pudo leer el monto del dispositivo. Acercalo e intentá de nuevo.';
      if (mountedRef.current) {
        setError(message);
        setStatus('error');
      }
      throw new Error(message);
    } finally {
      activeDeviceIdRef.current = null;
    }
  }, [stopScan]);

  return { isSupported, status, devices, error, startScan, stopScan, readAmount };
}
