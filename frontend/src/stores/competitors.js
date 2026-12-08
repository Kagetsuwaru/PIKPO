
import { ref, watch } from 'vue'

const defaultCompetitors = [
  {
    id: 1,
    productId: 1,
    name: 'Ароматическая свеча ваниль',
    url: '',
    price: 400,
    priceType: 'Обычная цена',
    available: true
  },
  {
    id: 2,
    productId: 1,
    name: 'Свеча ароматическая',
    url: '',
    price: 450,
    priceType: 'Обычная цена',
    available: true
  },
  {
    id: 3,
    productId: 1,
    name: 'Свеча декоративная',
    url: '',
    price: 500,
    priceType: 'Обычная цена',
    available: true
  }
]

function loadCompetitors() {
  try {
    const saved = localStorage.getItem('price-detector-competitors')

    return saved ? JSON.parse(saved) : defaultCompetitors
  } catch {
    return defaultCompetitors
  }
}

export const competitors = ref(loadCompetitors())

watch(
  competitors,
  value => {
    localStorage.setItem(
      'price-detector-competitors',
      JSON.stringify(value)
    )
  },
  { deep: true }
)
