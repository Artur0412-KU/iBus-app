import { Platform } from 'react-native';
import { WebAppNavigator } from './WebAppNavigator';
import { NativeAppNavigator } from './NativeAppNavigator';

export default function AppNavigator() {
  if (Platform.OS !== 'ios') {
    return <WebAppNavigator />;
  }

  return <NativeAppNavigator />;
}
