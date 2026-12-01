
import { ref } from 'vue'

export const priceHistory = ref([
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
])
