
<template>
  <div class="login-page">
    <div class="login-card">
      <h1>Ценовой детектор</h1>
      <h2>Регистрация</h2>
      <p>Демонстрационный режим: учётная запись не создаётся.</p>

      <form @submit.prevent="$router.push('/products')">
        <label>Электронная почта</label>
        <input type="email" placeholder="Введите email" required>

        <label>Пароль</label>
        <input type="password" placeholder="Не менее 8 символов"
          minlength="8" required>

        <button type="submit">Зарегистрироваться</button>
      </form>

      <p>
        Уже есть аккаунт?
        <RouterLink to="/">Войти</RouterLink>
      </p>
    </div>
  </div>
</template>
