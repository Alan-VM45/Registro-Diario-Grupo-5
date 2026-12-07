import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { categories } from '../data/categories';

export default function CategoryBadge({ category, size = 20, containerSize = 42 }) {
  const categoryData = categories.find((item) => item.name === category) ?? categories[5];

  return (
    <View
      style={[
        styles.badge,
        {
          width: containerSize,
          height: containerSize,
          backgroundColor: categoryData.background,
          borderRadius: Math.round(containerSize * 0.31),
        },
      ]}
    >
      <Ionicons name={categoryData.icon} size={size} color={categoryData.color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
