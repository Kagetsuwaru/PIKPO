
import { ref } from 'vue'

export const products = ref([
  {
    id: 1,
    name: 'Ароматическая свеча',
    price: 600,
    breakEvenPrice: 433.34,
    margin: 25,
    competitors: 3,
    changeThreshold: null
  },
  {
    id: 2,
    name: 'Гипсовое кашпо',
    price: 350,
    breakEvenPrice: 280,
    margin: 18,
    competitors: 4,
    changeThreshold: null
  },
  {
    id: 3,
    name: 'Декоративное мыло',
    price: 250,
    breakEvenPrice: 270,
    margin: -7.2,
    competitors: 2,
    changeThreshold: null
  }
])
