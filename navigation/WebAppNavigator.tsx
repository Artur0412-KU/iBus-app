import type { MainTabParamList } from 'types/types';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '@screens/home/HomeScreen';
import { Home, User } from 'lucide-react-native';
import ProfileScreen from '@screens/profile/ProfileScreen';

const WebTab = createBottomTabNavigator<MainTabParamList>();

export function WebAppNavigator() {
  return (
    <WebTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2B44FF',
        tabBarStyle: {
          height: 64,
          paddingTop: 6,
          paddingBottom: 8,
        },
      }}>
      <WebTab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused, color, size }) => (
            <Home color={color} size={size} strokeWidth={focused ? 2.75 : 2} />
          ),
        }}
      />
      <WebTab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused, color, size }) => (
            <User color={color} size={size} strokeWidth={focused ? 2.75 : 2} />
          ),
        }}
      />
    </WebTab.Navigator>
  );
}
