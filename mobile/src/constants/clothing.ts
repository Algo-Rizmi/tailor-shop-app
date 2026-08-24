export const OTHER_CLOTHING_TYPE = 'Other';

export interface ClothingTypeOption {
  // Stable, language-independent value — this is what's actually saved to
  // the backend and used for emoji lookup, so switching the UI language
  // never changes what's stored in existing or new receipts.
  key: string;
  // i18n key for the display label shown in the picker.
  labelKey: string;
  emoji: string;
}

export const CLOTHING_TYPES: ClothingTypeOption[] = [
  { key: 'Shirt', labelKey: 'clothingTypes.Shirt', emoji: '👕' },
  { key: 'Pants', labelKey: 'clothingTypes.Pants', emoji: '👖' },
  { key: 'Jacket', labelKey: 'clothingTypes.Jacket', emoji: '🧥' },
  { key: 'Suit', labelKey: 'clothingTypes.Suit', emoji: '🤵' },
  { key: 'Dress', labelKey: 'clothingTypes.Dress', emoji: '👗' },
  { key: 'Robe', labelKey: 'clothingTypes.Robe', emoji: '🥻' },
  { key: 'Coat', labelKey: 'clothingTypes.Coat', emoji: '🥼' },
  { key: 'Skirt', labelKey: 'clothingTypes.Skirt', emoji: '👘' },
  { key: 'Blouse', labelKey: 'clothingTypes.Blouse', emoji: '👚' },
  { key: 'Vest', labelKey: 'clothingTypes.Vest', emoji: '🦺' },
  { key: OTHER_CLOTHING_TYPE, labelKey: 'clothingTypes.Other', emoji: '✏️' },
];

export function emojiForClothingType(clothingType: string): string {
  const match = CLOTHING_TYPES.find((t) => t.key.toLowerCase() === clothingType.toLowerCase());
  return match?.emoji ?? '🧵';
}
