import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Eye from 'lucide-react-native/icons/eye';
import EyeClosed from 'lucide-react-native/icons/eye-closed';
import { Button } from '@components/ui/Button';
import { useAuth } from '@hooks/useAuth';
import type { FormErrors, LoginScreenProps } from 'types/types';

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const { login } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const handlePhoneChange = (value: string) => {
    setPhone(value);
    setErrors((current) => ({ ...current, phone: undefined }));
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setErrors((current) => ({ ...current, password: undefined }));
  };

  const handleLogin = () => {
    const nextErrors: FormErrors = {};
    const trimmedPhone = phone.trim();
    const digitCount = trimmedPhone.replace(/\D/g, '').length;

    if (!/^\+?[\d\s()-]+$/.test(trimmedPhone) || digitCount < 10 || digitCount > 15) {
      nextErrors.phone = 'Enter a valid phone number with 10–15 digits.';
    }

    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      login();
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white p-4 md:justify-center md:bg-slate-50 md:p-8">
      <KeyboardAvoidingView
        className="w-full max-w-[440px] flex-1 justify-between self-center md:flex-initial md:justify-start md:gap-8 md:rounded-3xl md:border md:border-slate-200 md:bg-white md:p-8 md:shadow-sm"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View className="gap-4">
          <Text className="text-ink mb-6 text-center text-3xl font-bold">Log In</Text>
          <View>
            <View className="bg-surface h-[56px] flex-row items-center rounded-[18px] px-4">
              <TextInput
                accessibilityLabel="Phone number"
                autoComplete="tel"
                keyboardType="phone-pad"
                placeholder="Phone number"
                placeholderTextColor="#858B94"
                value={phone}
                onChangeText={handlePhoneChange}
                textAlignVertical="center"
                className="text-ink flex-1 py-0 text-[18px] outline-none"
              />
              {phone.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear phone number"
                  onPress={() => handlePhoneChange('')}
                  hitSlop={10}
                  className="items-center justify-center p-2">
                  <Text className="text-lg font-bold text-[#B8BDC3]">×</Text>
                </Pressable>
              )}
            </View>
            {errors.phone && <Text className="text-danger mt-1 text-sm">{errors.phone}</Text>}
          </View>

          <View>
            <View className="bg-surface h-[56px] flex-row items-center rounded-[18px] px-4">
              <TextInput
                accessibilityLabel="Password"
                autoComplete="current-password"
                placeholder="Password"
                placeholderTextColor="#858B94"
                secureTextEntry={!passwordVisible}
                value={password}
                onChangeText={handlePasswordChange}
                onSubmitEditing={handleLogin}
                textAlignVertical="center"
                className="text-ink flex-1 py-0 text-[18px] outline-none"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
                onPress={() => setPasswordVisible((visible) => !visible)}
                hitSlop={4}
                className="p-2">
                {passwordVisible ? <Eye color="#858B94" /> : <EyeClosed color="#858B94" />}
              </Pressable>
            </View>
            {errors.password && <Text className="text-danger mt-1 text-sm">{errors.password}</Text>}
          </View>
        </View>

        <View className="gap-2 py-4 md:py-0">
          <Button title="Log In" onPress={handleLogin} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
