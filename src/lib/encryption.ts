// 데이터 암호화 유틸리티
// Difficulty: Mid
// Learning Keywords: TypeScript, 암호화, 웹 보안, AES-GCM
import { env } from './env';

/**
 * 문자열 데이터를 암호화합니다.
 * AES-GCM 알고리즘을 사용하여 안전하게 데이터를 보호합니다.
 * 
 * @param text 암호화할 텍스트
 * @returns 암호화된 데이터 (Base64 인코딩)
 */
export async function encryptData(text: string): Promise<string | null> {
  try {
    // 환경 변수에서 암호화 키를 가져옵니다
    const encryptionKey = env.DATA_ENCRYPTION_KEY;
    if (!encryptionKey) {
      console.warn('암호화 키가 설정되지 않아 암호화를 건너뜁니다.');
      return text;
    }

    // 키 데이터를 ArrayBuffer로 변환
    const encoder = new TextEncoder();
    const keyData = encoder.encode(encryptionKey);
    
    // 암호화 키 생성
    const key = await window.crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );
    
    // 초기화 벡터(IV) 생성 (매번 다른 IV 사용)
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    
    // 데이터 암호화
    const encodedText = encoder.encode(text);
    const encryptedData = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encodedText
    );
    
    // IV와 암호화된 데이터를 결합
    const encryptedArray = new Uint8Array(iv.length + encryptedData.byteLength);
    encryptedArray.set(iv);
    encryptedArray.set(new Uint8Array(encryptedData), iv.length);
    
    // Base64로 인코딩하여 문자열로 반환
    return btoa(String.fromCharCode(...encryptedArray));
  } catch (error) {
    console.error('데이터 암호화 중 오류 발생:', error);
    return null;
  }
}

/**
 * 암호화된 데이터를 복호화합니다.
 * 
 * @param encryptedText 암호화된 텍스트 (Base64 인코딩)
 * @returns 복호화된 원본 텍스트
 */
export async function decryptData(encryptedText: string): Promise<string | null> {
  try {
    // 암호화가 적용되지 않은 경우 그대로 반환
    const encryptionKey = env.DATA_ENCRYPTION_KEY;
    if (!encryptionKey) {
      return encryptedText;
    }
    
    // Base64 디코딩
    const encryptedArray = new Uint8Array(
      atob(encryptedText).split('').map(char => char.charCodeAt(0))
    );
    
    // IV와 암호화된 데이터 분리
    const iv = encryptedArray.slice(0, 12);
    const encryptedData = encryptedArray.slice(12);
    
    // 키 데이터 준비
    const encoder = new TextEncoder();
    const keyData = encoder.encode(encryptionKey);
    
    // 암호화 키 생성
    const key = await window.crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
    
    // 데이터 복호화
    const decryptedData = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      encryptedData
    );
    
    // 복호화된 데이터를 문자열로 변환
    const decoder = new TextDecoder();
    return decoder.decode(decryptedData);
  } catch (error) {
    console.error('데이터 복호화 중 오류 발생:', error);
    return null;
  }
}

/**
 * 민감한 사용자 데이터를 저장하기 전에 암호화합니다.
 * 개인정보보호법 및 GDPR 준수를 위한 함수입니다.
 * 
 * @param userId 사용자 ID
 * @param data 암호화할 민감한 데이터
 * @returns 암호화된 데이터 또는 null (오류 발생 시)
 */
export async function encryptSensitiveData(
  userId: string, 
  data: string
): Promise<string | null> {
  try {
    // 개발 환경에서는 암호화를 건너뛸 수 있음
    if (env.APP_ENV === 'development' && !env.DATA_ENCRYPTION_KEY) {
      console.warn('개발 환경에서 암호화 키 없이 실행 중: 암호화를 건너뜁니다.');
      return `[DEV_UNENCRYPTED]${data}`;
    }
    
    // 사용자 ID와 데이터를 결합하여 암호화 (사용자별 컨텍스트 유지)
    const dataWithContext = JSON.stringify({
      u: userId,
      d: data,
      t: new Date().toISOString()
    });
    
    return await encryptData(dataWithContext);
  } catch (error) {
    console.error('민감한 데이터 암호화 중 오류:', error);
    return null;
  }
}

/**
 * 암호화된 민감한 사용자 데이터를 복호화합니다.
 * 
 * @param encryptedData 암호화된 데이터
 * @param userId 요청한 사용자의 ID (데이터 소유권 확인용)
 * @returns 복호화된 원본 데이터 또는 null
 */
export async function decryptSensitiveData(
  encryptedData: string,
  userId: string
): Promise<string | null> {
  // 개발 환경에서 암호화되지 않은 데이터 처리
  if (encryptedData.startsWith('[DEV_UNENCRYPTED]')) {
    return encryptedData.replace('[DEV_UNENCRYPTED]', '');
  }
  
  try {
    const decrypted = await decryptData(encryptedData);
    if (!decrypted) return null;
    
    // JSON 파싱 및 사용자 ID 확인
    const parsed = JSON.parse(decrypted);
    
    // 사용자 ID가 일치하는지 확인 (다른 사용자의 데이터 접근 방지)
    if (parsed.u !== userId) {
      console.error('데이터 소유자 불일치: 액세스가 거부되었습니다');
      return null;
    }
    
    return parsed.d;
  } catch (error) {
    console.error('민감한 데이터 복호화 중 오류:', error);
    return null;
  }
} 