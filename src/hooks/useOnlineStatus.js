import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

export default function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => NetInfo.addEventListener((state) => {
    setIsOnline(Boolean(state.isConnected) && state.isInternetReachable !== false);
  }), []);

  return isOnline;
}
