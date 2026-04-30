import React from 'react';
import { ScrollView, View } from 'react-native';
import { Button, ModalHeader } from '@/components/ui';
import { StyledSafeAreaView } from '@/components';
import { CategoryFormFields, CategoryPreviewHero } from '@/features/categories/components';
import { useAddCategory } from '@/features/categories/hooks';

export default function AddCategory() {
  const {
    name, setName,
    type, setType,
    icon, setIcon,
    color, softColor,
    handleColorChange,
    budgetAmount, setBudgetAmount,
    saving,
    handleSave,
  } = useAddCategory();

  return (
    <StyledSafeAreaView noTopEdgeAndroid>
      <ModalHeader dismissVariant="close" title="New category" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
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
      </ScrollView>

      <View className="px-5 pb-safe-offset-3">
        <Button label="Create category" onPress={handleSave} size="large" loading={saving} />
      </View>
    </StyledSafeAreaView>
  );
}
