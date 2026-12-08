
<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { products } from '../stores/products'
import { competitors } from '../stores/competitors'
import { priceHistory } from '../stores/priceHistory'
import { notifications } from '../stores/notifications'
import AddCompetitorForm from '../components/AddCompetitorForm.vue'
import ExpensesPanel from '../components/ExpensesPanel.vue'

const route = useRoute()
const activeTab = ref('competitors')
const showCompetitorForm = ref(false)
const competitorError = ref('')
const competitorMessage = ref('')

const threshold = ref('')
const settingsMessage = ref('')
const settingsError = ref('')

const product = computed(() => {
  return products.value.find(
    item => item.id === Number(route.params.id)
  )
})

watch(product, (item) => {
  threshold.value = item?.changeThreshold ?? ''
  settingsMessage.value = ''
  settingsError.value = ''
}, { immediate: true })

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

function savePriceHistory(item) {
  priceHistory.value.push({
    id: crypto.randomUUID(),
    competitorId: item.id,
    price: item.available ? item.price : null,
    available: item.available,
    date: new Date().toISOString()
  })
}

function createNotification(item, oldPrice) {
  const savedThreshold = product.value.changeThreshold

  if (savedThreshold == null || oldPrice <= 0) {
    return
  }

  const change = (item.price - oldPrice) / oldPrice * 100

  const oldPriceCents = Math.round(oldPrice * 100)
  const newPriceCents = Math.round(item.price * 100)
  const thresholdUnits = Math.round(savedThreshold * 100)

  const difference = Math.abs(newPriceCents - oldPriceCents)

  if (difference * 10000 >= oldPriceCents * thresholdUnits) {
    notifications.value.push({
      id: crypto.randomUUID(),
      productId: product.value.id,
      productName: product.value.name,
      competitorId: item.id,
      competitorName: item.name,
      oldPrice: oldPrice,
      newPrice: item.price,
      change: Number(change.toFixed(2)),
      date: new Date().toISOString(),
      read: false
    })

    return true
  }

  return false
}

function openCompetitorForm() {
  competitorError.value = ''
  competitorMessage.value = ''

  if (productCompetitors.value.length >= 10) {
    competitorError.value = 'Можно добавить не более 10 конкурентов'
    return
  }

  showCompetitorForm.value = true
}

function addCompetitor(data) {
  competitorError.value = ''
  competitorMessage.value = ''

  if (productCompetitors.value.length >= 10) {
    competitorError.value = 'Можно добавить не более 10 конкурентов'
    showCompetitorForm.value = false
    return
  }

  const url = new URL(data.url)
  const path = url.pathname.replace(/\/+$/, '')

  const duplicate = productCompetitors.value.some(item =>
    item.url &&
    new URL(item.url).pathname.replace(/\/+$/, '') === path
  )

  if (duplicate) {
    competitorError.value = 'Этот конкурент уже добавлен'
    showCompetitorForm.value = false
    return
  }

  const newCompetitor = {
    id: Date.now(),
    productId: product.value.id,
    ...data
  }

  competitors.value.push(newCompetitor)

  savePriceHistory(newCompetitor)

  showCompetitorForm.value = false
}

function deleteCompetitor(id) {
  if (confirm('Удалить предложение конкурента, его историю цен и уведомления?')) {
    competitors.value = competitors.value.filter(
      item => item.id !== id
    )

    priceHistory.value = priceHistory.value.filter(
      item => item.competitorId !== id
    )

    notifications.value = notifications.value.filter(
      item => item.competitorId !== id
    )

    competitorError.value = ''
    competitorMessage.value = ''
  }
}

function refreshCompetitor(item, success = true) {
  competitorError.value = ''
  competitorMessage.value = ''

  // Имитация ошибки внешнего API
  if (!success) {
    item.available = false
    savePriceHistory(item)

    competitorError.value =
      'Не удалось получить цену товара «' + item.name +
      '». Предыдущая цена сохранена.'

    return
  }

  const oldPrice = item.price

  // Имитация получения новой цены
  item.price = Math.max(
    0.01,
    Math.round(item.price * 0.9 * 100) / 100
  )

  item.available = true

  savePriceHistory(item)

  const notificationCreated = createNotification(item, oldPrice)

  competitorMessage.value =
    'Цена товара «' + item.name + '» успешно обновлена'

  if (notificationCreated) {
    competitorMessage.value +=
      '. Создано уведомление об изменении цены.'
  }
}

function saveSettings() {
  settingsMessage.value = ''
  settingsError.value = ''

  const value = Number(threshold.value)

  if (!Number.isFinite(value) || value < 0.01 || value > 100) {
    settingsError.value =
      'Порог должен составлять от 0,01 до 100%'
    return
  }

  product.value.changeThreshold = value

  settingsMessage.value = 'Настройки успешно сохранены'
}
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
          <p class="settings-description">Демонстрационный режим: цены не запрашиваются у Ozon.</p>
          <p v-if="averagePrice !== null && product.price < averagePrice" class="form-error">Цена вашего товара ниже средней цены выбранных конкурентов.</p>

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

          <button @click="openCompetitorForm">
            Добавить конкурента
          </button>

          <p v-if="competitorError" class="form-error">
            {{ competitorError }}
          </p>

          <p v-if="competitorMessage" class="form-success">
            {{ competitorMessage }}
          </p>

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
                  <th>Действия</th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="item in productCompetitors"
                  :key="item.id"
                >
                  <td>{{ item.name }}</td>
                  <td>Ozon</td>

                  <td class="price-cell">
                    {{ item.price }} ₽

                    <span v-if="!item.available"
                          class="old-price">
                      Последняя цена
                    </span>
                  </td>

                  <td>
                    <span :class="item.available
                      ? 'status-available'
                      : 'status-unavailable'">
                      {{ item.available
                        ? 'Доступно'
                        : 'Недоступно' }}
                    </span>
                  </td>

                  <td>
                    <div class="competitor-actions">
                      <button
                        class="refresh-button"
                        @click="refreshCompetitor(item)"
                      >
                        Обновить
                      </button>

                      <button
                        class="refresh-button"
                        @click="$router.push(
                          '/competitors/' + item.id + '/history'
                        )"
                      >
                        История цен
                      </button>

                      <button
                        class="test-error-button"
                        @click="refreshCompetitor(item, false)"
                      >
                        Имитировать отказ
                      </button>

                      <button
                        class="delete-button"
                        @click="deleteCompetitor(item.id)"
                      >
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p v-if="productCompetitors.length === 0">
            Предложения конкурентов отсутствуют
          </p>
        </section>

        <ExpensesPanel
          v-else-if="activeTab === 'expenses'"
          :key="product.id"
          :product="product"
        />

        <section v-else-if="activeTab === 'settings'">
          <h3>Настройки уведомлений</h3>

          <form
            class="settings-form"
            @submit.prevent="saveSettings"
          >
            <label for="threshold">
              Порог значительного изменения цены, %
            </label>

            <input
              id="threshold"
              v-model="threshold"
              type="number"
              min="0.01"
              max="100"
              step="0.01"
              placeholder="Например, 10"
              @input="settingsMessage = ''; settingsError = ''"
              required
            >

            <p class="settings-description">
              Уведомление формируется, если цена конкурента
              увеличилась или уменьшилась на заданный процент
              или более.
            </p>

            <button type="submit">
              Сохранить настройки
            </button>
          </form>

          <p>
            Установленный порог:
            <strong>
              {{ product.changeThreshold == null
                ? 'Не установлен'
                : product.changeThreshold + '%' }}
            </strong>
          </p>

          <p v-if="settingsMessage" class="form-success">
            {{ settingsMessage }}
          </p>

          <p v-if="settingsError" class="form-error">
            {{ settingsError }}
          </p>
        </section>
      </div>

      <AddCompetitorForm
        v-if="showCompetitorForm"
        @close="showCompetitorForm = false"
        @add="addCompetitor"
      />
    </main>

    <main v-else>
      <h2>Товар не найден</h2>
      <RouterLink to="/products">Вернуться к товарам</RouterLink>
    </main>
  </div>
</template>

<style scoped>
.settings-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 450px;
}

.settings-form input {
  padding: 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 16px;
  width: 100%;
}

.settings-description {
  color: #64748b;
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
}
</style>
