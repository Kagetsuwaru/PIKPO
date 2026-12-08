
import { ref, watch } from 'vue'

function loadNotifications() {
  try {
    const saved = localStorage.getItem('price-detector-notifications')

    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export const notifications = ref(loadNotifications())

watch(
  notifications,
  value => {
    localStorage.setItem(
      'price-detector-notifications',
      JSON.stringify(value)
    )
  },
  { deep: true }
)
