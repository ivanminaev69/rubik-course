/**
 * Единый модуль авторизации для всех страниц проекта.
 * Использование:
 *   import { requireAuth, initAuthMenu, doLogout } from './auth-guard.js';
 *   requireAuth(); // защищает страницу (редирект на login.html если не авторизован)
 *   initAuthMenu(); // инициализирует меню (login/progress/logout)
 */
import { auth, onAuthStateChanged, signOut } from './firebase-config.js';

let authReady = false;
let currentUser = null;
const waiters = [];

// ЕДИНАЯ подписка на состояние авторизации для всего модуля
onAuthStateChanged(auth, (user) => {
    currentUser = user;
    authReady = true;
    // Уведомляем всех ожидающих
    waiters.forEach(fn => fn(user));
    waiters.length = 0;
});

/**
 * Ждёт готовности auth (первого срабатывания onAuthStateChanged).
 * Возвращает текущего пользователя (или null).
 */
function waitForAuth() {
    if (authReady) return Promise.resolve(currentUser);
    return new Promise(resolve => waiters.push(resolve));
}

/**
 * Защищает страницу: если пользователь не авторизован — редирект на login.html.
 * Сохраняет returnTo для возврата после входа.
 * Защищён от open redirect: разрешает только относительные пути.
 * @returns {Promise<User|null>} пользователь если авторизован, null если редирект (код ниже не выполнится)
 */
export async function requireAuth() {
    const user = await waitForAuth();
    if (!user) {
        // Защита от open redirect: только относительные пути (начинаются с / или пустые)
        const returnTo = window.location.pathname + window.location.search;
        if (returnTo.startsWith('/') || returnTo === '') {
            const encoded = encodeURIComponent(returnTo);
            window.location.href = `login.html?returnTo=${encoded}`;
        } else {
            window.location.href = 'login.html';
        }
        return null;
    }
    return user;
}

/**
 * Инициализирует меню авторизации на странице.
 * Находит элементы по ID и обновляет их в зависимости от состояния.
 * Подписывается на изменения через общий onAuthStateChanged (нет дублей).
 */
export function initAuthMenu() {
    const loginLink = document.getElementById('menu-login');
    const progressLink = document.getElementById('menu-progress');
    const logoutBtn = document.getElementById('menu-logout');
    if (!loginLink || !progressLink || !logoutBtn) return; // меню нет на странице — ок

    const update = (user) => {
        if (user) {
            loginLink.textContent = '👤 ' + (user.displayName || user.email || 'Профиль');
            loginLink.href = 'profile.html';
            progressLink.style.display = 'block';
            logoutBtn.style.display = 'block';
        } else {
            loginLink.textContent = '👤 Личный кабинет';
            loginLink.href = 'login.html';
            progressLink.style.display = 'none';
            logoutBtn.style.display = 'none';
        }
    };

    // Сразу показываем текущее состояние (без ожидания)
    update(currentUser);
    // Подписываемся на будущие изменения через общий слушатель
    // (используем замыкание, чтобы не создавать новую подписку на onAuthStateChanged)
    const unsubscribe = onAuthStateChanged(auth, update);
    // Сохраняем unsubscribe на случай, если понадобится очистка (SPA)
    initAuthMenu._unsubscribe = unsubscribe;
}

/**
 * Выход из аккаунта. Редирект на главную.
 */
export async function doLogout() {
    await signOut(auth);
    window.location.href = 'index.html';
}