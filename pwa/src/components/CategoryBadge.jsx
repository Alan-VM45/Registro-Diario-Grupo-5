import {
  IoCarOutline,
  IoEllipsisHorizontalOutline,
  IoFastFoodOutline,
  IoFilmOutline,
  IoHomeOutline,
  IoMedkitOutline,
} from 'react-icons/io5'
import { categories } from '../data/mockExpenses.js'
import '../styles/CategoryBadge.css'

const categoryIcons = {
  IoFastFoodOutline,
  IoCarOutline,
  IoHomeOutline,
  IoFilmOutline,
  IoMedkitOutline,
  IoEllipsisHorizontalOutline,
}

export default function CategoryBadge({ category, iconOnly = false }) {
  const categoryData = categories.find((item) => item.name === category)
  const Icon = categoryData ? categoryIcons[categoryData.icon] : null

  return (
    <span
      className={`category-badge${iconOnly ? ' category-badge--icon-only' : ''}`}
      style={categoryData ? {
        color: categoryData.color,
        backgroundColor: categoryData.background,
      } : undefined}
    >
      {Icon && <Icon aria-hidden="true" />}
      {!iconOnly && category}
    </span>
  )
}
