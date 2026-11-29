
<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { products } from '../stores/products'
import { competitors } from '../stores/competitors'

const route = useRoute()
const activeTab = ref('competitors')

const product = computed(() => {
  return products.value.find(
    item => item.id === Number(route.params.id)
  )
})

const productCompetitors = computed(() => {
  return competitors.value.filter(
    item => item.productId === Number(route.params.id)
  )
})

const availablePrices = computed(() => {
  return productCompetitors.value
    .filter(item => item.available)
    .map(item => item.price)
})

const minPrice = computed(() => {
  if (availablePrices.value.length === 0) {
    return null
  }

  return Math.min(...availablePrices.value)
})

const maxPrice = computed(() => {
  if (availablePrices.value.length === 0) {
    return null
  }

  return Math.max(...availablePrices.value)
})

const averagePrice = computed(() => {
  if (availablePrices.value.length === 0) {
    return null
  }

  const sum = availablePrices.value.reduce((a, b) => a + b, 0)

  return sum / availablePrices.value.length
})
</script>

<template>
  <div class="products-page">
    <header>
      <h1>Ценовой детектор</h1>

      <nav>
        <RouterLink to="/products">Мои товары</RouterLink>
      </nav>
    </header>

    <main v-if="product">
      <h2>{{ product.name }}</h2>

      <p>Цена продажи: {{ product.price }} ₽</p>

      <div class="product-tabs">
        <button
          @click="activeTab = 'competitors'"
          :class="{ active: activeTab === 'competitors' }">
          Конкуренты
        </button>

        <button
          @click="activeTab = 'expenses'"
          :class="{ active: activeTab === 'expenses' }">
          Затраты и расчёт
        </button>

        <button
          @click="activeTab = 'settings'"
          :class="{ active: activeTab === 'settings' }">
          Настройки
        </button>
      </div>

      <div class="tab-content">
        <section v-if="activeTab === 'competitors'">
          <h3>Предложения конкурентов</h3>

          <div class="price-statistics">
            <div class="statistic-card">
              <p>Минимальная цена</p>
              <h2>{{ minPrice === null ? '—' : minPrice + ' ₽' }}</h2>
            </div>

            <div class="statistic-card">
              <p>Средняя цена</p>
              <h2>
                {{ averagePrice === null
                  ? '—' : averagePrice.toFixed(2) + ' ₽' }}
              </h2>
            </div>

            <div class="statistic-card">
              <p>Максимальная цена</p>
              <h2>{{ maxPrice === null ? '—' : maxPrice + ' ₽' }}</h2>
            </div>
          </div>

          <p v-if="availablePrices.length === 0">
            Нет доступных цен для сравнения
          </p>

          <p>Конкурентов: {{ productCompetitors.length }} из 10</p>

          <button>Добавить конкурента</button>

          <div class="table-container">
            <table
              v-if="productCompetitors.length > 0"
              class="competitors-table"
            >
              <thead>
                <tr>
                  <th>Название товара</th>
                  <th>Маркетплейс</th>
                  <th>Цена</th>
                  <th>Статус</th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="item in productCompetitors"
                  :key="item.id"
                >
                  <td>{{ item.name }}</td>
                  <td>Ozon</td>
                  <td>{{ item.price }} ₽</td>
                  <td>
                    {{ item.available ? 'Доступно' : 'Недоступно' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p v-if="productCompetitors.length === 0">
            Предложения конкурентов отсутствуют
          </p>
        </section>

        <section v-else-if="activeTab === 'expenses'">
          <h3>Затраты и экономические расчёты</h3>
        </section>

        <section v-else-if="activeTab === 'settings'">
          <h3>Настройки уведомлений</h3>
        </section>
      </div>
    </main>

    <main v-else>
      <h2>Товар не найден</h2>
      <RouterLink to="/products">Вернуться к товарам</RouterLink>
    </main>
  </div>
</template>
