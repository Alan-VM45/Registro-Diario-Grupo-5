import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import CategoryBadge from './CategoryBadge';
import { formatCurrency, formatDate } from '../data/categories';
import { getReceiptThumbnail } from '../services/cloudinary';

export default function ExpenseRow({ expense, showDate = false, onPress }) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      style={styles.row}
    >
      <CategoryBadge category={expense.category} />
      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={1}>{expense.title}</Text>
        <Text style={styles.meta}>
          {expense.category}{showDate ? `  ·  ${formatDate(expense.createdAt)}` : ''}
        </Text>
        {expense.pending ? <Text style={styles.pending}>Sin sincronizar</Text> : null}
      </View>
      {expense.receiptUrl ? (
        <Image
          accessibilityLabel="Miniatura del comprobante"
          source={{ uri: getReceiptThumbnail(expense.receiptUrl, 200) }}
          style={styles.thumbnail}
        />
      ) : null}
      <Text style={styles.amount}>− {formatCurrency(expense.amount)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E4E9E4',
    gap: 12,
    paddingVertical: 8,
  },
  details: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: '#182721',
    fontSize: 14,
    fontWeight: '700',
  },
  meta: {
    color: '#78827D',
    fontSize: 12,
  },
  pending: {
    color: '#78827D',
    fontSize: 10,
  },
  thumbnail: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#E4E9E4',
  },
  amount: {
    color: '#182721',
    fontSize: 13,
    fontWeight: '700',
  },
});