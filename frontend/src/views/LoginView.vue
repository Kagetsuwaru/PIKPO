
<template>
  <div class="login-page">
    <div class="login-card">
      <h1>Ценовой детектор</h1>
      <h2>Вход в систему</h2>

      <form @submit.prevent>
        <label>Электронная почта</label>
        <input type="email" placeholder="Введите email" required>

        <label>Пароль</label>
        <input type="password" placeholder="Введите пароль" required>

        <button type="submit">Войти</button>
      </form>

      <p>Нет аккаунта? 
         <RouterLink to="/register">Зарегистрироваться</RouterLink>
    </p>
    </div>
  </div>
</template>



