
import { ref, watch } from 'vue'

const defaultPriceHistory = [
  {
    id: 1,
    competitorId: 1,
    price: 400,
    date: new Date().toISOString()
  },
  {
    id: 2,
    competitorId: 2,
    price: 450,
    date: new Date().toISOString()
  },
  {
    id: 3,
    competitorId: 3,
    price: 500,
    date: new Date().toISOString()
  }
]

function loadPriceHistory() {
  try {
    const saved = localStorage.getItem('price-detector-history')

    return saved ? JSON.parse(saved) : defaultPriceHistory
  } catch {
    return defaultPriceHistory
  }
}

export const priceHistory = ref(loadPriceHistory())

watch(
  priceHistory,
  value => {
    localStorage.setItem(
      'price-detector-history',
      JSON.stringify(value)
    )
  },
  { deep: true }
)
