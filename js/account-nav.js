import { getFirebase, authError } from './firebase-client.js';

const logout = document.querySelector('[data-logout]');
const login = document.querySelector('[data-login-link]');
const signup = document.querySelector('[data-signup-link]');
try {
  const { auth, authSDK } = await getFirebase();
  authSDK.onAuthStateChanged(auth, user => {
    login.hidden = Boolean(user);
    signup.hidden = Boolean(user);
    logout.hidden = !user;
  });
  logout.addEventListener('click', async () => {
    logout.disabled = true;
    try { await authSDK.signOut(auth); }
    catch (error) {
      document.querySelector('#account-title').textContent = authError(error);
      document.querySelector('#account-dialog').showModal();
    } finally { logout.disabled = false; }
  });
} catch {
  // 설정 전에도 회원가입·로그인 화면으로 이동할 수 있다.
}
