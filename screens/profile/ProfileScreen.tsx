import { Alert, Image, Platform, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@components/ui/Button';
import { useAuth } from '@hooks/useAuth';
import type { ProfileScreenProps } from 'types/types';
import { saveDataJson } from '@utils/saveDataJson';
import data from '../../data/data.json';
import { Pencil } from 'lucide-react-native';
import { useState } from 'react';

export default function ProfileScreen(_props: ProfileScreenProps) {
  const { logout } = useAuth();
  const [name, setName] = useState(data.driver.name);

  const handleEditName = () => {
    if (Platform.OS === 'web') {
      const next = window.prompt('Enter your new name:', name);
      const trimmed = next?.trim();
      if (trimmed) {
        data.driver.name = trimmed;
        setName(trimmed);
        void saveDataJson();
      }
      return;
    }

    Alert.prompt(
      'Edit name',
      'Enter your new name:',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Save',
          onPress: (newName?: string) => {
            const trimmed = newName?.trim();
            if (trimmed) {
              data.driver.name = trimmed;
              setName(trimmed);
              void saveDataJson();
            }
          },
        },
      ],
      'plain-text',
      name
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white p-4 md:justify-center md:p-8">
      <View className="mx-auto w-full max-w-xl gap-6 md:p-8">
        <Text className="text-ink text-3xl font-bold">Profile</Text>
        <View className="flex flex-row items-center gap-5">
          <Image
            src="https://eatmygoal.tv/wp-content/uploads/2017/10/Mourinho-Bus-driver.png"
            className="h-20 w-20 rounded-full"
          />
          <View className="flex gap-1">
            <Text className="text-xl font-semibold">{name}</Text>
            <Pressable onPress={handleEditName} className="flex flex-row items-center gap-1">
              <Pencil size={12} color={'#2b44ff'} />
              <Text className="text-[#2b44ff]">Edit name</Text>
            </Pressable>
          </View>
        </View>

        <Button title="Log Out" onPress={logout} />
      </View>
    </SafeAreaView>
  );
}
