import { TagIcon as Tag, XIcon as X } from 'lucide-nativewind';
import React, { useState } from 'react';
import { Keyboard, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { cleanTags, haptics, MAX_TAGS, normaliseTag, useTheme } from '@/lib';

interface Props {
  tags: string[];
  onChange: (tags: string[]) => void;
  /** Existing tags matching what has been typed, minus the ones already on. */
  suggest: (query: string) => string[];
}

/**
 * Labels that cut across categories.
 *
 * Most of what people used to put in the note is a qualifier that recurs —
 * "work", "reimbursable" — and as a tag it is filterable and shows up on the
 * row, which the note never did.
 */
export function TagField({ tags, onChange, suggest }: Props) {
  const { tk } = useTheme();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const full = tags.length >= MAX_TAGS;
  // Suggestions only appear once the field is engaged, and no longer sit under
  // the empty state where a lone standing tag reads as a preselected value.
  const suggestions = full || !focused ? [] : suggest(query);
  const typed = normaliseTag(query);
  // Only offer to create what is not already an existing tag, or the list shows
  // the same word twice.
  const canCreate = !!typed && !tags.includes(typed) && !suggestions.includes(typed);

  function add(tag: string) {
    const next = cleanTags([...tags, tag]);
    if (next.length === tags.length) return;
    haptics.select();
    onChange(next);
    setQuery('');
  }

  function remove(tag: string) {
    haptics.tap();
    onChange(tags.filter((t) => t !== tag));
  }

  return (
    <View className="p-[14px] border-b border-border gap-[10px]">
      <View className="flex-row items-center gap-[10px]">
        <Tag size={16} className="text-text3" strokeWidth={2} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={full ? `${MAX_TAGS} tags is the limit` : 'Add a tag…'}
          placeholderTextColor={tk.text3}
          editable={!full}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={() => {
            if (canCreate) add(query);
            else Keyboard.dismiss();
          }}
          className="flex-1 text-[15px] font-geist text-text p-0"
          cursorColor={tk.accent}
          selectionColor={tk.accent + '15'}
        />
      </View>

      {tags.length > 0 && (
        <View className="flex-row flex-wrap gap-[6px]">
          {tags.map((tag) => (
            <Pressable
              key={tag}
              accessibilityRole="button"
              accessibilityLabel={`Remove tag ${tag}`}
              onPress={() => remove(tag)}
              className="flex-row items-center gap-1 px-[10px] py-[5px] rounded-full bg-accent-soft active:opacity-70"
            >
              <Text className="text-[12px] font-geist-medium text-accent">{tag}</Text>
              <X size={11} color={tk.accent} strokeWidth={2.5} />
            </Pressable>
          ))}
        </View>
      )}

      {(canCreate || suggestions.length > 0) && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ gap: 6, paddingRight: 8 }}
        >
          {canCreate && (
            <Pressable
              accessibilityRole="button"
              onPress={() => add(query)}
              className="px-[10px] py-[5px] rounded-full border border-border2 active:opacity-70"
            >
              <Text className="text-[12px] font-geist-medium text-text2">+ {typed}</Text>
            </Pressable>
          )}
          {suggestions.map((tag) => (
            <Pressable
              key={tag}
              accessibilityRole="button"
              onPress={() => add(tag)}
              className="px-[10px] py-[5px] rounded-full bg-surface2 border border-border active:opacity-70"
            >
              <Text className="text-[12px] font-geist text-text2">{tag}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
