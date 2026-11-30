import './global.css';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PortalProvider } from '@gorhom/portal';
import RootNavigator from '@navigation/RootNavigator';

export default function App() {
  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaProvider>
        <PortalProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </PortalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

