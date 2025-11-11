// 날짜를 한국 형식(YYYY.MM.DD)으로 변환하는 함수
export function formatKoreanDate(timestamp: number): string {
  // 백엔드에서 전달된 값이 초 단위일 경우를 대비해 * 1000
  const date = new Date(timestamp * 1000);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}.${month}.${day}`;
}

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return '오늘';
  } else if (date.toDateString() === yesterday.toDateString()) {
    return '어제';
  } else {
    return date.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' });
  }
};

// Helper function to convert Java LocalDateTime array to Date string
export const parseJavaLocalDateTime = (dateArray: number[] | string): string => {
  if (typeof dateArray === 'string') return dateArray;
  if (!Array.isArray(dateArray)) return new Date().toISOString();

  // dateArray format: [year, month, day, hour, minute, second, nanosecond]
  const [year, month, day, hour = 0, minute = 0, second = 0, nano = 0] = dateArray;
  const date = new Date(year, month - 1, day, hour, minute, second, Math.floor(nano / 1000000));
  return date.toISOString();
};