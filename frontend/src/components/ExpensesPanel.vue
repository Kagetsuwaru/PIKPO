
<script setup>
import { ref, computed } from 'vue'
import { calculate } from '../services/calculations.js'

const props = defineProps(['product'])

const expenseName = ref('')
const expenseAmount = ref('')
const editingId = ref(null)

const commissionPercent = ref(
  props.product.commissionPercent ?? 0
)

const desiredMargin = ref(
  props.product.desiredMargin ?? 20
)

const expenses = computed(() => {
  return props.product.expenses ?? []
})

const totalExpenses = computed(() => {
  return expenses.value.reduce(
    (sum, item) => sum + Number(item.amount), 0
  )
})

const result = computed(() => calculate(props.product))
const breakEvenPrice = computed(() => result.value.breakEvenPrice)
const recommendedPrice = computed(() => result.value.recommendedPrice)
const currentMargin = computed(() => result.value.margin)

function clearForm() {
  expenseName.value = ''
  expenseAmount.value = ''
  editingId.value = null
}

function saveExpense() {
  const name = expenseName.value.trim()
  const amount = Number(expenseAmount.value)

  if (
    !name ||
    expenseAmount.value === '' ||
    !Number.isFinite(amount) ||
    amount < 0
  ) {
    return
  }

  if (!props.product.expenses) {
    props.product.expenses = []
  }

  if (editingId.value === null) {
    props.product.expenses.push({
      id: Date.now(),
      name,
      amount
    })
  } else {
    const item = props.product.expenses.find(
      item => item.id === editingId.value
    )

    if (item) {
      item.name = name
      item.amount = amount
    }
  }

  clearForm()
}

function editExpense(item) {
  editingId.value = item.id
  expenseName.value = item.name
  expenseAmount.value = item.amount
}

function deleteExpense(id) {
  if (confirm('Удалить статью затрат?')) {
    props.product.expenses = expenses.value.filter(
      item => item.id !== id
    )

    clearForm()
  }
}

function saveCalculationSettings() {
  const commission = commissionPercent.value === "" ? NaN : Number(commissionPercent.value)
  const margin = desiredMargin.value === "" ? NaN : Number(desiredMargin.value)

  if (
    !Number.isFinite(commission) ||
    commission < 0 ||
    commission >= 100
  ) {
    alert('Комиссия должна быть от 0 до 99,99%')
    return
  }

  if (
    !Number.isFinite(margin) ||
    margin < 0 ||
    margin >= 100 ||
    commission + margin >= 100
  ) {
    alert('Сумма комиссии и маржинальности должна быть меньше 100%')
    return
  }

  props.product.commissionPercent = commission
  props.product.desiredMargin = margin
  alert('Настройки расчёта сохранены')
}
</script>

<template>
  <section>
    <h3>Затраты на единицу товара</h3>

    <p class="expenses-description">
      Укажите закупочную стоимость или расходы на производство,
      упаковку, логистику и другие затраты на одну единицу товара.
    </p>

    <div v-if="expenses.length > 0" class="table-container">
      <table class="competitors-table">
        <thead>
          <tr>
            <th>Статья затрат</th>
            <th>Сумма</th>
            <th>Действия</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="item in expenses" :key="item.id">
            <td>{{ item.name }}</td>
            <td class="price-cell">
              {{ Number(item.amount).toFixed(2) }} ₽
            </td>
            <td>
              <div class="expense-actions">
                <button
                  class="refresh-button"
                  @click="editExpense(item)"
                >
                  Изменить
                </button>

                <button
                  class="delete-button"
                  @click="deleteExpense(item.id)"
                >
                  Удалить
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-else>Статьи затрат отсутствуют</p>

    <form class="expense-form" @submit.prevent="saveExpense">
      <h3>
        {{ editingId === null
          ? 'Добавление статьи затрат'
          : 'Редактирование статьи затрат' }}
      </h3>

      <label for="expense-name">Название статьи</label>

      <input
        id="expense-name"
        v-model="expenseName"
        type="text"
        placeholder="Например, упаковка"
        required
      >

      <label for="expense-amount">Сумма, ₽</label>

      <input
        id="expense-amount"
        v-model="expenseAmount"
        type="number"
        min="0"
        step="0.01"
        required
      >

      <button type="submit">
        {{ editingId === null
          ? 'Добавить статью затрат'
          : 'Сохранить изменения' }}
      </button>

      <button
        v-if="editingId !== null"
        type="button"
        @click="clearForm"
      >
        Отмена
      </button>
    </form>

    <div class="expenses-total">
      <p>Общая сумма фиксированных затрат на единицу товара</p>
      <h2>{{ expenses.length ? totalExpenses.toFixed(2) + ' ₽' : '—' }}</h2>
    </div>

    <div class="calculation-settings">
      <h3>Параметры расчёта</h3>

      <label for="commission">
        Комиссия Ozon, %
      </label>

      <input
        id="commission"
        v-model.number="commissionPercent"
        type="number"
        min="0"
        max="99.99"
        step="0.01"
      >

      <label for="desired-margin">
        Желаемая маржинальность, %
      </label>

      <input
        id="desired-margin"
        v-model.number="desiredMargin"
        type="number"
        min="0"
        max="99.99"
        step="0.01"
      >

      <button @click="saveCalculationSettings">
        Сохранить параметры
      </button>
    </div>

    <div class="calculation-results">
      <h3>Результаты расчёта</h3>
      <div class="result-row"><span>Прибыль с единицы</span><strong>{{ result.profit === null ? '—' : result.profit.toFixed(2) + ' ₽' }}</strong></div>

      <div class="result-row">
        <span>Безубыточная цена</span>
        <strong>
          {{ breakEvenPrice === null
            ? 'Невозможно рассчитать'
            : breakEvenPrice.toFixed(2) + ' ₽' }}
        </strong>
      </div>

      <div class="result-row">
        <span>Рекомендуемая цена</span>
        <strong>
          {{ recommendedPrice === null
            ? 'Невозможно рассчитать'
            : recommendedPrice.toFixed(2) + ' ₽' }}
        </strong>
      </div>

      <div class="result-row">
        <span>Текущая маржинальность</span>
        <strong>
          {{ currentMargin === null
            ? '—'
            : currentMargin.toFixed(2) + '%' }}
        </strong>
      </div>

      <p v-if="expenses.length === 0" class="calculation-warning">
        Добавьте статьи затрат, чтобы получить корректный расчёт.
      </p>

      <p
        v-else-if="currentMargin !== null && currentMargin < 0"
        class="calculation-warning"
      >
        Внимание: текущая цена ниже безубыточной.
        Продажа товара приносит убыток.
      </p>

      <p
        v-else-if="
          breakEvenPrice !== null &&
          Number(props.product.price) < breakEvenPrice
        "
        class="calculation-warning"
      >
        Текущая цена ниже безубыточной.
      </p>
    </div>
  </section>
</template>

<style scoped>
.expenses-description {
  color: #64748b;
  font-size: 14px;
  line-height: 1.5;
}

.expense-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.expense-form,
.calculation-settings {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 450px;
  margin-top: 24px;
}

.expense-form input,
.calculation-settings input {
  width: 100%;
  padding: 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
}

.expenses-total,
.calculation-results {
  background: #f1f5f9;
  padding: 20px;
  border-radius: 8px;
  margin-top: 24px;
}

.expenses-total p {
  margin: 0;
  color: #64748b;
  font-size: 14px;
}

.expenses-total h2 {
  margin: 12px 0 0;
  font-size: 28px;
}

.result-row {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #cbd5e1;
}

.calculation-warning {
  color: #b45309;
  line-height: 1.5;
  margin-top: 16px;
}
</style>
