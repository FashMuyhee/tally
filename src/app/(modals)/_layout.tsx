import { Stack } from 'expo-router';
import { Platform } from 'react-native';

export default function ModalsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: Platform.OS == 'android' ? 'modal' : 'formSheet',
        animation: 'slide_from_bottom',
        sheetLargestUndimmedDetentIndex: 0,
        sheetAllowedDetents: [1],
        sheetElevation: 0,
      }}
    />
  );
}
