import { PermissionsAndroid, Platform } from 'react-native';

const SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb';
const CHARACTERISTIC_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb';

let manager;
let managerInitialized = false;

function getManager() {
  if (managerInitialized) return manager;
  managerInitialized = true;

  try {
    const { BleManager } = require('react-native-ble-plx');
    manager = new BleManager();
  } catch {
    manager = null;
  }

  return manager;
}

export function isBluetoothSupported() {
  return Boolean(getManager()) && (Platform.OS === 'android' || Platform.OS === 'ios');
}

export async function requestBluetoothPermissions() {
  if (Platform.OS === 'ios') return true;
  if (Platform.OS !== 'android') return false;

  const permissions = Number(Platform.Version) >= 31
    ? [
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
    ]
    : [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];
  const results = await PermissionsAndroid.requestMultiple(permissions);

  return permissions.every((permission) => results[permission] === PermissionsAndroid.RESULTS.GRANTED);
}

export async function getBluetoothState() {
  const bleManager = getManager();
  if (!bleManager) throw new Error('Bluetooth no está disponible en este dispositivo');
  return bleManager.state();
}

export function scanDevices(onDevice, durationMs = 8000, onError) {
  const bleManager = getManager();
  if (!bleManager) throw new Error('Bluetooth no está disponible en este dispositivo');

  let stopped = false;
  let timer;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    bleManager.stopDeviceScan().catch((error) => {
      if (onError) onError(error);
      else console.warn('No se pudo detener el escaneo Bluetooth:', error);
    });
  };

  bleManager.startDeviceScan(null, { allowDuplicates: false }, (error, device) => {
    if (error) {
      stop();
      if (onError) onError(error);
      else console.warn('Error durante el escaneo Bluetooth:', error);
      return;
    }

    if (device) {
      onDevice({
        id: device.id,
        name: device.name ?? device.localName ?? 'Sin nombre',
        rssi: device.rssi,
      });
    }
  }).catch((error) => {
    stop();
    if (onError) onError(error);
    else console.warn('No se pudo iniciar el escaneo Bluetooth:', error);
  });

  timer = setTimeout(stop, durationMs);
  return stop;
}

function decodeBase64Utf8(value) {
  let bytes;

  if (typeof atob === 'function') {
    const binary = atob(value);
    bytes = Array.from(binary, (character) => character.charCodeAt(0));
  } else {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    bytes = [];
    let buffer = 0;
    let bits = 0;

    for (const character of value) {
      if (character === '=') break;
      const digit = alphabet.indexOf(character);
      if (digit < 0) continue;
      buffer = (buffer << 6) | digit;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        bytes.push((buffer >> bits) & 0xff);
      }
    }
  }

  if (typeof TextDecoder === 'function') return new TextDecoder().decode(new Uint8Array(bytes));
  return decodeURIComponent(bytes.map((byte) => `%${byte.toString(16).padStart(2, '0')}`).join(''));
}

export async function readAmountFromDevice(deviceId) {
  const bleManager = getManager();
  if (!bleManager) throw new Error('Bluetooth no está disponible en este dispositivo');

  let connectedDevice;
  try {
    connectedDevice = await bleManager.connectToDevice(deviceId, { timeout: 10000 });
    await connectedDevice.discoverAllServicesAndCharacteristics();

    const services = await connectedDevice.services();
    if (!services.some((service) => service.uuid.toLowerCase() === SERVICE_UUID)) {
      throw new Error('Este dispositivo no publica un monto de ExpenseTracker');
    }

    const characteristic = await connectedDevice.readCharacteristicForService(
      SERVICE_UUID,
      CHARACTERISTIC_UUID,
    );
    if (!characteristic.value) throw new Error('El dispositivo no envió ningún monto');

    const text = decodeBase64Utf8(characteristic.value);
    const match = text.match(/-?\d+(?:[.,]\d+)?/);
    const amount = match ? Number(match[0].replace(',', '.')) : NaN;
    if (!Number.isFinite(amount)) throw new Error('El dispositivo envió un monto inválido');
    return amount;
  } finally {
    if (connectedDevice) {
      try {
        await bleManager.cancelDeviceConnection(deviceId);
      } catch (error) {
        console.warn('No se pudo cerrar la conexión Bluetooth:', error);
      }
    }
  }
}

export function cancelBluetoothConnection(deviceId) {
  const bleManager = getManager();
  if (!bleManager) return Promise.resolve();
  return bleManager.cancelDeviceConnection(deviceId);
}
