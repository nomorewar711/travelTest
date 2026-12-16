import { firebaseConfig } from './firebase-config.js';

let pending;
export function getFirebase() {
  if (!pending) pending = initialize().catch(error => { pending = undefined; throw error; });
  return pending;
}
async function initialize() {
  if (Object.values(firebaseConfig).some(value => !value)) {
    throw new Error('Firebase 연결 설정이 준비되지 않았습니다. 운영자에게 문의해 주세요.');
  }
  const [appSDK, authSDK, dbSDK] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js')
  ]);
  const app = appSDK.getApps().length ? appSDK.getApp() : appSDK.initializeApp(firebaseConfig);
  return { auth: authSDK.getAuth(app), db: dbSDK.getDatabase(app), authSDK, dbSDK };
}

export function authError(error) {
  const messages = {
    'auth/email-already-in-use': '가입할 수 없는 이메일입니다. 로그인 또는 비밀번호 재설정을 이용해 주세요.',
    'auth/invalid-email': '올바른 이메일 주소를 입력해 주세요.',
    'auth/weak-password': '비밀번호가 보안 기준에 맞지 않습니다. 더 긴 비밀번호를 사용해 주세요.',
    'auth/password-does-not-meet-requirements': '비밀번호가 보안 기준에 맞지 않습니다.',
    'auth/invalid-credential': '이메일 또는 비밀번호를 확인해 주세요.',
    'auth/wrong-password': '이메일 또는 비밀번호를 확인해 주세요.',
    'auth/user-not-found': '이메일 또는 비밀번호를 확인해 주세요.',
    'auth/too-many-requests': '요청이 많습니다. 잠시 후 다시 시도해 주세요.',
    'auth/network-request-failed': '네트워크 연결을 확인하고 다시 시도해 주세요.',
    'auth/operation-not-allowed': '현재 이메일 가입이 활성화되지 않았습니다. 운영자에게 문의해 주세요.'
  };
  return messages[error.code] || (!error.code && error.message.startsWith('Firebase 연결') ? error.message : '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.');
}
