
<script setup>
import { ref, computed } from 'vue'
import ProductCard from '../components/ProductCard.vue'
import { products } from '../stores/products'
import { competitors } from '../stores/competitors'
import { priceHistory } from '../stores/priceHistory'
import { notifications } from '../stores/notifications'

const search = ref('')
const showAddForm = ref(false)
const showEditForm = ref(false)

const newName = ref('')
const newPrice = ref('')

const editingProduct = ref(null)
const editName = ref('')
const editPrice = ref('')

const unreadCount = computed(() => {
  return notifications.value.filter(item => !item.read).length
})

const filteredProducts = computed(() => {
  return products.value.filter(product =>
    product.name.toLowerCase().includes(search.value.toLowerCase())
  )
})

function addProduct() {
  const name = newName.value.trim()
  const price = Number(newPrice.value)

  if (!name || !Number.isFinite(price) || price <= 0) {
    return
  }

  products.value.push({
    id: Date.now(),
    name,
    price,
    breakEvenPrice: null,
    recommendedPrice: null,
    margin: null,
    desiredMargin: 20,
    commissionPercent: 0,
    competitors: 0,
    changeThreshold: null,
    expenses: []
  })

  newName.value = ''
  newPrice.value = ''
  showAddForm.value = false
  search.value = ''
}

function openEditForm(product) {
  editingProduct.value = product
  editName.value = product.name
  editPrice.value = product.price
  showEditForm.value = true
}

function saveProduct() {
  const name = editName.value.trim()
  const price = Number(editPrice.value)

  if (!name || !Number.isFinite(price) || price <= 0) {
    return
  }

  editingProduct.value.name = name
  editingProduct.value.price = price

  showEditForm.value = false
  editingProduct.value = null
}

function deleteProduct(product) {
  if (!confirm(
    'Удалить товар «' + product.name +
    '» вместе с конкурентами, историей цен и уведомлениями?'
  )) {
    return
  }

  const productCompetitorIds = competitors.value
    .filter(item => item.productId === product.id)
    .map(item => item.id)

  competitors.value = competitors.value.filter(
    item => item.productId !== product.id
  )

  priceHistory.value = priceHistory.value.filter(
    item => !productCompetitorIds.includes(item.competitorId)
  )

  notifications.value = notifications.value.filter(
    item => item.productId !== product.id
  )

  products.value = products.value.filter(
    item => item.id !== product.id
  )
}

function exportCSV() {
  if (products.value.length === 0) {
    alert('Нет товаров для экспорта')
    return
  }

  const headers = [
    'Название товара',
    'Цена продажи',
    'Общие затраты',
    'Безубыточная цена',
    'Рекомендуемая цена',
    'Маржинальность',
    'Комиссия Ozon',
    'Желаемая маржинальность',
    'Количество конкурентов'
  ]

  const rows = products.value.map(product => {
    const expenses = product.expenses ?? []

    const totalExpenses = expenses.reduce(
      (sum, item) => sum + Number(item.amount), 0
    )

    return [
      product.name,
      product.price,
      totalExpenses.toFixed(2),
      product.breakEvenPrice ?? '',
      product.recommendedPrice ?? '',
      product.margin ?? '',
      product.commissionPercent ?? 0,
      product.desiredMargin ?? 20,
      competitors.value.filter(
        item => item.productId === product.id
      ).length
    ]
  })

  const csvContent = [
    headers,
    ...rows
  ].map(row =>
    row.map(value =>
      '"' + String(value).replace(/"/g, '""') + '"'
    ).join(';')
  ).join('\n')

  const blob = new Blob(
    ['\uFEFF' + csvContent],
    { type: 'text/csv;charset=utf-8;' }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'price_detector_products.csv'
  link.click()

  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="products-page">
    <header>
      <h1>Ценовой детектор</h1>

      <nav>
        <button @click="$router.push('/notifications')">
          Уведомления
          <span v-if="unreadCount > 0">
            ({{ unreadCount }})
          </span>
        </button>

        <RouterLink to="/">Выйти</RouterLink>
      </nav>
    </header>

    <main>
      <h2>Мои товары</h2>

      <div class="toolbar">
        <input
          type="search"
          placeholder="Поиск по названию"
          v-model="search"
        >

        <button @click="showAddForm = true">
          Добавить товар
        </button>

        <button @click="exportCSV">
          Экспорт CSV
        </button>
      </div>

      <div class="products-list">
        <div
          v-for="product in filteredProducts"
          :key="product.id"
          class="product-item"
        >
          <ProductCard :product="product" />

          <div class="product-actions">
            <button @click="openEditForm(product)">
              Изменить
            </button>

            <button
              class="delete-button"
              @click="deleteProduct(product)"
            >
              Удалить
            </button>
          </div>
        </div>
      </div>

      <p v-if="filteredProducts.length === 0">
        Товары не найдены
      </p>
    </main>

    <div v-if="showAddForm" class="modal-background">
      <div class="modal">
        <h2>Добавление товара</h2>

        <form @submit.prevent="addProduct">
          <label>Название товара</label>

          <input
            v-model="newName"
            type="text"
            required
          >

          <label>Цена продажи, ₽</label>

          <input
            v-model="newPrice"
            type="number"
            min="0.01"
            step="0.01"
            required
          >

          <div class="modal-buttons">
            <button
              type="button"
              @click="showAddForm = false"
            >
              Отмена
            </button>

            <button type="submit">
              Добавить
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="showEditForm" class="modal-background">
      <div class="modal">
        <h2>Редактирование товара</h2>

        <form @submit.prevent="saveProduct">
          <label>Название товара</label>

          <input
            v-model="editName"
            type="text"
            required
          >

          <label>Цена продажи, ₽</label>

          <input
            v-model="editPrice"
            type="number"
            min="0.01"
            step="0.01"
            required
          >

          <div class="modal-buttons">
            <button
              type="button"
              @click="showEditForm = false"
            >
              Отмена
            </button>

            <button type="submit">
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.product-item {
  margin-bottom: 16px;
}

.product-actions {
  display: flex;
  gap: 10px;
  margin-top: 8px;
  flex-wrap: wrap;
}

.product-actions button {
  padding: 8px 14px;
  cursor: pointer;
}

.delete-button {
  color: #b91c1c;
}

.modal form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal input {
  padding: 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 15px;
}

.modal-buttons {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}
</style>
