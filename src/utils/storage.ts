// 플랫폼별 스토리지 호환성 유틸리티
// 웹: localStorage 사용, React Native: AsyncStorage 사용

// AsyncStorage는 React Native 환경에서만 import
let AsyncStorage: any = null;

// React Native 환경 감지 및 AsyncStorage 동적 import
const isReactNative = typeof window === 'undefined' || !window.localStorage;

if (isReactNative) {
  try {
    // React Native 환경에서만 AsyncStorage import
    AsyncStorage = require('@react-native-async-storage/async-storage').default;
  } catch (error) {
    console.warn('AsyncStorage not available, falling back to memory storage');
  }
}

/**
 * 플랫폼별 스토리지 인터페이스
 * 웹: localStorage 사용
 * React Native: AsyncStorage 사용
 */
export const storage = {
  /**
   * 키-값 쌍을 스토리지에 저장
   * @param key 저장할 키
   * @param value 저장할 값 (문자열)
   */
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      if (isReactNative && AsyncStorage) {
        // React Native 환경: AsyncStorage 사용
        await AsyncStorage.setItem(key, value);
      } else if (typeof window !== 'undefined' && window.localStorage) {
        // 웹 환경: localStorage 사용
        localStorage.setItem(key, value);
      } else {
        // 폴백: 메모리 스토리지 (테스트 환경 등)
        console.warn('No storage available, data will not persist');
      }
    } catch (error) {
      console.error('Storage setItem error:', error);
      throw error;
    }
  },

  /**
   * 키에 해당하는 값을 스토리지에서 조회
   * @param key 조회할 키
   * @returns 저장된 값 또는 null
   */
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (isReactNative && AsyncStorage) {
        // React Native 환경: AsyncStorage 사용
        return await AsyncStorage.getItem(key);
      } else if (typeof window !== 'undefined' && window.localStorage) {
        // 웹 환경: localStorage 사용 (동기 → 비동기 래핑)
        return localStorage.getItem(key);
      } else {
        // 폴백: null 반환
        return null;
      }
    } catch (error) {
      console.error('Storage getItem error:', error);
      return null;
    }
  },

  /**
   * 키에 해당하는 값을 스토리지에서 제거
   * @param key 제거할 키
   */
  removeItem: async (key: string): Promise<void> => {
    try {
      if (isReactNative && AsyncStorage) {
        // React Native 환경: AsyncStorage 사용
        await AsyncStorage.removeItem(key);
      } else if (typeof window !== 'undefined' && window.localStorage) {
        // 웹 환경: localStorage 사용
        localStorage.removeItem(key);
      } else {
        // 폴백: 아무것도 하지 않음
        console.warn('No storage available for removeItem');
      }
    } catch (error) {
      console.error('Storage removeItem error:', error);
      throw error;
    }
  },

  /**
   * 객체를 JSON 문자열로 변환하여 저장
   * @param key 저장할 키
   * @param value 저장할 객체
   */
  setObject: async (key: string, value: any): Promise<void> => {
    try {
      const jsonValue = JSON.stringify(value);
      await storage.setItem(key, jsonValue);
    } catch (error) {
      console.error('Storage setObject error:', error);
      throw error;
    }
  },

  /**
   * JSON 문자열을 객체로 파싱하여 조회
   * @param key 조회할 키
   * @returns 파싱된 객체 또는 null
   */
  getObject: async (key: string): Promise<any | null> => {
    try {
      const jsonValue = await storage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error('Storage getObject error:', error);
      return null;
    }
  }
};

// 기본 export
export default storage; 