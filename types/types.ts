import type { ReactNode } from 'react';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeBottomTabScreenProps } from '@react-navigation/bottom-tabs/unstable';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { LucideIcon } from 'lucide-react-native';

export type FormErrors = {
  phone?: string;
  password?: string;
};

export interface AuthState {
  isLogined: boolean;
  login: () => void;
  logout: () => void;
}

export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
  App: NavigatorScreenParams<MainTabParamList> | undefined;
  Details: { itemId: string };
};

export type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export type HomeScreenProps = CompositeScreenProps<
  NativeBottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList, 'App'>
>;

export type ProfileScreenProps = CompositeScreenProps<
  NativeBottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList, 'App'>
>;

export type ButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
};

export type BottomSheetProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export type HorizontalCalendarPickerProps = {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  /** Local YYYY-MM-DD dates that should display an indicator dot. */
  markedDates?: readonly string[];
};

export type MonthPickerProps = {
  selectedDate: Date;
  onSelect: (date: Date) => void;
};

export interface StatusConfigItem {
  label: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  iconColor: string;
  Icon: LucideIcon;
}

export interface AssignmentBus {
  plate: string;
  bus: string;
  seats: number;
}

export interface AssignmentEndpoint {
  time: string;
  place: string;
}

export interface AssignmentItineraryItem {
  time: string;
  stop: string;
}

export interface AssignmentProps {
  id: string;
  type: string;
  client: string;
  bus: AssignmentBus;
  start: AssignmentEndpoint;
  end: AssignmentEndpoint;
  passengers: number;
  itinerary: AssignmentItineraryItem[];
  status: string;
  updatedAt: string;
  onStatusChange?: (id: string, newStatus: string) => void;
}
