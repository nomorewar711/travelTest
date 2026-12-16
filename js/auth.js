import { getFirebase, authError } from './firebase-client.js';

const form = document.querySelector('#auth-form');
const message = document.querySelector('#auth-message');
const signup = form.dataset.mode === 'signup';
let busy = false;
function showMessage(text, success = false) {
  message.textContent = text;
  message.dataset.success = String(success);
}
function lock(value) {
  busy = value;
  form.querySelectorAll('button').forEach(button => { button.disabled = value; });
  form.setAttribute('aria-busy', String(value));
}
document.querySelectorAll('[data-toggle]').forEach(button => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.toggle);
    const visible = input.type === 'password';
    input.type = visible ? 'text' : 'password';
    button.textContent = visible ? '숨기기' : '보기';
    button.setAttribute('aria-pressed', String(visible));
    button.setAttribute('aria-label', visible ? '비밀번호 숨기기' : '비밀번호 표시');
  });
});
const confirm = document.querySelector('#password-confirm');
function validateConfirm() {
  confirm?.setCustomValidity(confirm.value === form.elements.password.value ? '' : '비밀번호가 일치하지 않습니다.');
}
confirm?.addEventListener('input', validateConfirm);
form.elements.password.addEventListener('input', validateConfirm);

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy) return;
  if (signup) {
    validateConfirm();
    if (!form.reportValidity()) return;
    if (form.elements.name.value.trim().length < 2) {
      showMessage('이름을 두 글자 이상 입력해 주세요.');
      form.elements.name.focus();
      return;
    }
  }
  lock(true);
  showMessage('요청을 처리하고 있습니다.');
  let createdUser;
  let sdk;
  try {
    const { auth, db, authSDK, dbSDK } = await getFirebase();
    sdk = authSDK;
    await authSDK.setPersistence(auth, authSDK.browserSessionPersistence);
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    if (signup) {
      const credential = await authSDK.createUserWithEmailAndPassword(auth, email, password);
      createdUser = credential.user;
      const displayName = form.elements.name.value.trim();
      await authSDK.updateProfile(createdUser, { displayName });
      await dbSDK.set(dbSDK.ref(db, `users/${createdUser.uid}`), {
        displayName, email: createdUser.email,
        createdAt: dbSDK.serverTimestamp(), updatedAt: dbSDK.serverTimestamp(),
        termsVersion: 'development-2026-12', consentAt: dbSDK.serverTimestamp()
      });
    } else {
      await authSDK.signInWithEmailAndPassword(auth, email, password);
    }
    form.reset();
    showMessage(signup ? '회원가입이 완료되었습니다. 홈으로 이동합니다.' : '로그인되었습니다. 홈으로 이동합니다.', true);
    window.location.replace('../index.html');
  } catch (error) {
    if (createdUser) {
      try {
        await sdk.deleteUser(createdUser);
        showMessage('회원 정보 저장에 실패해 가입을 취소했습니다. 잠시 후 다시 시도해 주세요.');
      } catch {
        showMessage('계정은 생성되었으나 회원 정보 저장에 실패했습니다. 다시 가입하지 말고 로그인 후 운영자에게 문의해 주세요.');
      }
    } else showMessage(authError(error));
  } finally { lock(false); }
});
document.querySelector('#reset-password')?.addEventListener('click', async () => {
  if (busy) return;
  const email = form.elements.email;
  if (!email.reportValidity()) return;
  lock(true);
  showMessage('재설정 요청을 처리하고 있습니다.');
  try {
    const { auth, authSDK } = await getFirebase();
    await authSDK.sendPasswordResetEmail(auth, email.value.trim());
    showMessage('가입된 이메일이라면 비밀번호 재설정 메일이 발송됩니다. 스팸함도 확인해 주세요.', true);
  } catch (error) { showMessage(authError(error)); }
  finally { lock(false); }
});
getFirebase().catch(error => showMessage(authError(error)));
