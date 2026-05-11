import React from 'react';
import { View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Button, ModalHeader } from '@/components/ui';
import { StyledSafeAreaView } from '@/components';
import { CategoryFormFields, CategoryPreviewHero } from '@/features/categories/components';
import { useAddCategory } from '@/features/categories/hooks';

export default function AddCategory() {
  const {
    name,
    setName,
    type,
    setType,
    icon,
    setIcon,
    color,
    softColor,
    handleColorChange,
    budgetAmount,
    setBudgetAmount,
    saving,
    handleSave,
  } = useAddCategory();

  return (
    <StyledSafeAreaView>
      <ModalHeader dismissVariant="close" title="New category" />

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 16 }}
        bottomOffset={80}
      >
        <CategoryPreviewHero name={name} icon={icon} color={color} softColor={softColor} />

        <View className="px-5">
          <CategoryFormFields
            name={name}
            onNameChange={setName}
            type={type}
            onTypeChange={setType}
            icon={icon}
            onIconChange={setIcon}
            color={color}
            softColor={softColor}
            onColorChange={handleColorChange}
            budgetAmount={budgetAmount}
            onBudgetChange={setBudgetAmount}
          />
        </View>
      </KeyboardAwareScrollView>

      <View className="px-5 pb-safe-offset-3">
        <Button label="Create category" onPress={handleSave} size="large" loading={saving} />
      </View>
    </StyledSafeAreaView>
  );
}
