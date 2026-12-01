
<script setup>
import { ref } from 'vue'

const emit = defineEmits(['close', 'add'])

const url = ref('')
const error = ref('')
const receivedProduct = ref(null)

function getProduct() {
  error.value = ''
  receivedProduct.value = null

  if (!/^https:\/\/(www\.)?ozon\.ru\/product\/[^/?#]+/.test(url.value.trim())) {
    error.value = 'Введите корректную ссылку на товар Ozon'
    return
  }

  receivedProduct.value = {
    name: 'Демонстрационный товар Ozon',
    url: url.value.trim(),
    price: 470,
    priceType: 'Обычная цена',
    available: true
  }
}

function addCompetitor() {
  if (receivedProduct.value) {
    emit('add', receivedProduct.value)
  }
}
</script>

<template>
  <div class="modal-background">
    <div class="modal">
      <h2>Добавление конкурента</h2>

      <p>Маркетплейс: Ozon</p>

      <form @submit.prevent="getProduct">
        <label>Ссылка на товар конкурента</label>

        <input
          v-model="url"
          type="url"
          placeholder="https://www.ozon.ru/product/..."
          @input="receivedProduct = null; error = ''"
          required
        >

        <button type="submit">Получить данные</button>
      </form>

      <p v-if="error" class="form-error">
        {{ error }}
      </p>

      <div v-if="receivedProduct" class="received-product">
        <p>Демонстрационные данные</p>

        <h3>{{ receivedProduct.name }}</h3>

        <p>Цена: {{ receivedProduct.price }} ₽</p>

        <p>Тип цены: {{ receivedProduct.priceType }}</p>
      </div>

      <div class="modal-buttons">
        <button @click="emit('close')">
          Отмена
        </button>

        <button
          :disabled="!receivedProduct"
          @click="addCompetitor"
        >
          Добавить
        </button>
      </div>
    </div>
  </div>
</template>
