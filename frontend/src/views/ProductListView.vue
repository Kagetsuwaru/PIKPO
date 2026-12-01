
<script setup>
import { ref, computed } from 'vue'
import ProductCard from '../components/ProductCard.vue'
import { products } from '../stores/products'
import { notifications } from '../stores/notifications'

const search = ref('')
const showAddForm = ref(false)
const newName = ref('')
const newPrice = ref('')

const unreadCount = computed(() => {
  return notifications.value.filter(item => !item.read).length
})

const filteredProducts = computed(() => {
  return products.value.filter(product =>
    product.name.toLowerCase().includes(search.value.toLowerCase())
  )
})

function addProduct() {
  if (newName.value.trim() && Number(newPrice.value) > 0) {
    products.value.push({
      id: Date.now(),
      name: newName.value.trim(),
      price: Number(newPrice.value),
      breakEvenPrice: null,
      margin: null,
      competitors: 0,
      changeThreshold: null
    })

    newName.value = ''
    newPrice.value = ''
    showAddForm.value = false
    search.value = ''
  }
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

        <button>Экспорт CSV</button>
      </div>

      <div class="products-list">
        <ProductCard
          v-for="product in filteredProducts"
          :key="product.id"
          :product="product"
        />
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
  </div>
</template>
