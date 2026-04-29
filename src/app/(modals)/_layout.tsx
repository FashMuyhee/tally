import { Stack } from 'expo-router';

export default function ModalsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: 'formSheet',
        sheetLargestUndimmedDetentIndex: 0,
        sheetAllowedDetents: [1],
        sheetElevation: 0,
      }}
    />
  );
}
