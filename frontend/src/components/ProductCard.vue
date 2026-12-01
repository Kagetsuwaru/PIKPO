
<script setup>
import { computed } from 'vue'
import { competitors } from '../stores/competitors'

const props = defineProps(['product'])

const competitorCount = computed(() => {
  return competitors.value.filter(
    item => item.productId === props.product.id
  ).length
})
</script>

<template>
  <article class="product-card">
    <h3>{{ product.name }}</h3>

    <p>Цена продажи</p>
    <h2>{{ product.price }} ₽</h2>

    <hr>

    <p>
      Безубыточная цена:
      {{ product.breakEvenPrice === null
        ? '—' : product.breakEvenPrice + ' ₽' }}
    </p>

    <p>
      Маржинальность:
      {{ product.margin === null
        ? '—' : product.margin + '%' }}
    </p>

    <p>Конкурентов: {{ competitorCount }} из 10</p>

    <p v-if="product.breakEvenPrice === null">
      Недостаточно данных для расчёта
    </p>

    <p v-if="product.breakEvenPrice !== null &&
             product.price < product.breakEvenPrice"
       class="loss-warning">
      Риск убыточности
    </p>

    <button @click="$router.push('/products/' + product.id)">
      Открыть карточку
    </button>
  </article>
</template>
