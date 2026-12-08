
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import Chart from 'chart.js/auto'
import { competitors } from '../stores/competitors'
import { priceHistory } from '../stores/priceHistory'

const route = useRoute()

const chartCanvas = ref(null)
let chart = null

const competitor = computed(() => {
  return competitors.value.find(
    item => item.id === Number(route.params.id)
  )
})

const history = computed(() => {
  return priceHistory.value
    .filter(item => item.competitorId === Number(route.params.id))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
})

function formatDate(date) {
  return new Date(date).toLocaleString('ru-RU')
}

onMounted(() => {
  if (chartCanvas.value) {
    chart = new Chart(chartCanvas.value, {
      type: 'line',

      data: {
        labels: history.value.map(
          item => formatDate(item.date)
        ),

        datasets: [
          {
            label: 'Цена, ₽',
            data: history.value.map(item => item.price),
            borderColor: '#334155',
            backgroundColor: '#334155',
            tension: 0.1
          }
        ]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    })
  }
})

onUnmounted(() => {
  if (chart) {
    chart.destroy()
  }
})
</script>

<template>
  <div class="products-page">
    <header>
      <h1>Ценовой детектор</h1>

      <nav>
        <RouterLink to="/products">
          Мои товары
        </RouterLink>
      </nav>
    </header>

    <main v-if="competitor">
      <RouterLink :to="'/products/' + competitor.productId">
        ← Вернуться к карточке товара
      </RouterLink>

      <h2>История цен</h2>

      <h3>{{ competitor.name }}</h3>

      <p>Маркетплейс: Ozon</p>

      <p>
        Последняя полученная цена:
        {{ competitor.price }} ₽
      </p>

      <div class="tab-content">
        <h3>Динамика изменения цены</h3>

        <p>Период: всё время</p>

        <div v-if="history.length > 0"
             class="history-chart">
          <canvas ref="chartCanvas"></canvas>
        </div>

        <p v-else>История цен отсутствует</p>
      </div>

      <div class="tab-content">
        <h3>История полученных цен</h3>

        <div class="table-container">
          <table class="competitors-table">
            <thead>
              <tr>
                <th>Дата и время получения</th>
                <th>Цена</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="item in history" :key="item.id">
                <td>{{ formatDate(item.date) }}</td>
                <td class="price-cell">
                  {{ item.available === false ? 'Недоступно' : item.price + ' ₽' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>

    <main v-else>
      <h2>Предложение не найдено</h2>

      <RouterLink to="/products">
        Вернуться к товарам
      </RouterLink>
    </main>
  </div>
</template>

<style scoped>
.history-chart {
  position: relative;
  height: 300px;
  width: 100%;
}

main a {
  color: #334155;
  text-decoration: none;
}

main a:hover {
  text-decoration: underline;
}
</style>
