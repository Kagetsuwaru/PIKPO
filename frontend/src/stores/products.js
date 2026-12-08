import { calculate } from '../services/calculations.js'

import { ref, watch } from 'vue'

const defaultProducts = [
  {
    id: 1,
    name: 'Ароматическая свеча',
    price: 600,
    breakEvenPrice: null,
    recommendedPrice: null,
    margin: null,
    desiredMargin: 20,
    commissionPercent: 0,
    competitors: 3,
    changeThreshold: null,
    expenses: []
  },
  {
    id: 2,
    name: 'Гипсовое кашпо',
    price: 350,
    breakEvenPrice: null,
    recommendedPrice: null,
    margin: null,
    desiredMargin: 20,
    commissionPercent: 0,
    competitors: 4,
    changeThreshold: null,
    expenses: []
  },
  {
    id: 3,
    name: 'Декоративное мыло',
    price: 250,
    breakEvenPrice: null,
    recommendedPrice: null,
    margin: null,
    desiredMargin: 20,
    commissionPercent: 0,
    competitors: 2,
    changeThreshold: null,
    expenses: []
  }
]

function loadProducts() {
  try {
    const saved = localStorage.getItem('price-detector-products')

    return saved ? JSON.parse(saved) : defaultProducts
  } catch {
    return defaultProducts
  }
}

export const products = ref(loadProducts())

watch(products, items => {
  for (const product of items) {
    const result = calculate(product)
    for (const key of ['breakEvenPrice', 'recommendedPrice', 'margin']) {
      if (product[key] !== result[key]) product[key] = result[key]
    }
  }
}, { deep: true, immediate: true, flush: 'sync' })

watch(
  products,
  value => {
    localStorage.setItem(
      'price-detector-products',
      JSON.stringify(value)
    )
  },
  { deep: true }
)
