
<script setup>
import { computed } from 'vue'
import { notifications } from '../stores/notifications'

const sortedNotifications = computed(() => {
  return [...notifications.value].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  )
})

const unreadCount = computed(() => {
  return notifications.value.filter(item => !item.read).length
})

function markAsRead(item) {
  item.read = true
}

function formatDate(date) {
  return new Date(date).toLocaleString('ru-RU')
}
</script>

<template>
  <div class="products-page">
    <header>
      <h1>Ценовой детектор</h1>

      <nav>
        <RouterLink to="/products">Мои товары</RouterLink>
        <RouterLink to="/">Выйти</RouterLink>
      </nav>
    </header>

    <main>
      <h2>Уведомления</h2>

      <p>Непрочитанных уведомлений: {{ unreadCount }}</p>

      <div v-if="notifications.length === 0" class="tab-content">
        Уведомления отсутствуют
      </div>

      <div
        v-for="item in sortedNotifications"
        :key="item.id"
        class="notification-card"
        :class="{ unread: !item.read }"
      >
        <div class="notification-header">
          <h3>Значительное изменение цены</h3>

          <span class="notification-status">
            {{ item.read ? 'Прочитано' : 'Новое' }}
          </span>
        </div>

        <p>Ваш товар: {{ item.productName }}</p>

        <p>Конкурент: {{ item.competitorName }}</p>

        <div class="notification-prices">
          <span>{{ item.oldPrice }} ₽</span>
          <span>→</span>
          <strong>{{ item.newPrice }} ₽</strong>

          <strong :class="item.change > 0
            ? 'price-up'
            : 'price-down'">
            {{ item.change > 0 ? '+' : '' }}{{ item.change }}%
          </strong>
        </div>

        <p class="notification-date">
          {{ formatDate(item.date) }}
        </p>

        <div class="notification-actions">
          <button
            @click="$router.push('/products/' + item.productId)"
          >
            Открыть товар
          </button>

          <button
            v-if="!item.read"
            @click="markAsRead(item)"
          >
            Отметить прочитанным
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.notification-card {
  background: white;
  padding: 24px;
  margin-bottom: 16px;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #cbd5e1;
  border-radius: 12px;
}

.notification-card.unread {
  border-left-color: #2563eb;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.notification-header h3 {
  margin: 0;
}

.notification-status {
  color: #64748b;
  font-size: 13px;
}

.unread .notification-status {
  color: #2563eb;
  font-weight: bold;
}

.notification-prices {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-size: 20px;
  margin: 20px 0;
}

.price-up {
  color: #dc2626;
}

.price-down {
  color: #15803d;
}

.notification-date {
  color: #64748b;
  font-size: 14px;
}

.notification-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 20px;
}
</style>
