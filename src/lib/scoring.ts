import {
  MountainData,
  ScoreBreakdown,
  ScoredMountain,
  WeekendDay,
} from '@/types/mountain';

/**
 * 100점 기준 설산 추천 점수 계산
 * - 현재 적설 관측: 30점
 * - 최근 강설 기록: 20점
 * - 주말 기온: 15점
 * - 주말 날씨: 15점
 * - 풍속 및 안전: 10점
 * - 접근성 및 코스 적합성: 10점
 */
export function calculateSnowScore(
  mountain: MountainData,
  day: WeekendDay
): ScoreBreakdown {
  const weather = mountain.weather[day];
  const snow = mountain.snowObservation;
  const status = mountain.snowStatus[day];

  // 1. 현재 적설 관측 (30점)
  let currentSnow = 0;
  if (snow.currentDepthCm !== null) {
    if (snow.currentDepthCm >= 20) currentSnow = 30;
    else if (snow.currentDepthCm >= 10) currentSnow = 25;
    else if (snow.currentDepthCm >= 3) currentSnow = 18;
    else if (snow.currentDepthCm > 0) currentSnow = 10;
  } else if (status === '눈 예보') {
    currentSnow = 14;
  } else if (status === '눈 남아 있을 가능성') {
    currentSnow = 10;
  }

  // 2. 최근 강설 기록 (20점)
  let recentSnow = 0;
  if (snow.recentSnowfall === true) {
    recentSnow = 20;
  } else if (status === '눈 예보') {
    recentSnow = 15;
  } else if (snow.recentSnowfall === null) {
    recentSnow = 6;
  }

  // 3. 주말 기온 (15점) - 영하권 유지 시 눈꽃·설경 유지에 유리
  let weekendTemp = 0;
  if (weather.tempMax <= 0) {
    weekendTemp = 15;
  } else if (weather.tempMin <= -3 && weather.tempMax <= 3) {
    weekendTemp = 12;
  } else if (weather.tempMin <= 0) {
    weekendTemp = 8;
  } else {
    weekendTemp = 3;
  }

  // 4. 주말 날씨 (15점)
  let weekendWeather = 0;
  switch (weather.condition) {
    case '맑음':
      weekendWeather = 15;
      break;
    case '구름많음':
      weekendWeather = 12;
      break;
    case '눈':
      weekendWeather = 11;
      break;
    case '흐림':
      weekendWeather = 8;
      break;
    case '비/눈':
      weekendWeather = 4;
      break;
  }

  // 5. 풍속 및 안전 (10점)
  let windSafety = 0;
  if (weather.windSpeedMs <= 5 && weather.gustSpeedMs <= 9) {
    windSafety = 10;
  } else if (weather.windSpeedMs <= 8 && weather.gustSpeedMs <= 13) {
    windSafety = 7;
  } else if (weather.windSpeedMs <= 11) {
    windSafety = 4;
  } else {
    windSafety = 1;
  }

  // 6. 접근성(부산 출발) 및 코스 적합성 (10점)
  let accessibilityCourse = 0;
  if (mountain.accessibility.driveTimeHours <= 2.5) {
    accessibilityCourse += 6;
  } else if (mountain.accessibility.driveTimeHours <= 4.0) {
    accessibilityCourse += 4;
  } else {
    accessibilityCourse += 2;
  }

  if (mountain.course.difficulty === '초급') {
    accessibilityCourse += 4;
  } else if (mountain.course.difficulty === '중급') {
    accessibilityCourse += 3;
  } else {
    accessibilityCourse += 2;
  }

  const total =
    currentSnow +
    recentSnow +
    weekendTemp +
    weekendWeather +
    windSafety +
    accessibilityCourse;

  // 위험 기상 및 입산통제 경고 (점수와 무관하게 표시)
  const warningMessages: string[] = [];
  if (mountain.trailControl.status === '전면통제') {
    warningMessages.push('탐방로 전면통제 중 — 입산 불가');
  } else if (mountain.trailControl.status === '부분통제') {
    warningMessages.push('일부 탐방로 통제 — 우회 코스 확인 필요');
  } else if (mountain.trailControl.status === '확인 필요') {
    warningMessages.push('입산통제 여부 확인 필요');
  }

  if (weather.windSpeedMs >= 11 || weather.gustSpeedMs >= 16) {
    warningMessages.push(
      `강풍 주의 (풍속 ${weather.windSpeedMs}m/s, 돌풍 ${weather.gustSpeedMs}m/s)`
    );
  }

  if (weather.feelsLikeMin <= -15) {
    warningMessages.push(`강한 한파 주의 (체감온도 ${weather.feelsLikeMin}°C)`);
  }

  if (weather.condition === '비/눈') {
    warningMessages.push('비/눈 혼재로 빙판·저체온증 주의');
  }

  return {
    currentSnow,
    recentSnow,
    weekendTemp,
    weekendWeather,
    windSafety,
    accessibilityCourse,
    total,
    hasWarning: warningMessages.length > 0,
    warningMessages,
  };
}

export function getScoredMountains(
  mountains: MountainData[],
  day: WeekendDay
): ScoredMountain[] {
  return mountains
    .map((mountain) => ({
      ...mountain,
      score: calculateSnowScore(mountain, day),
    }))
    .sort((a, b) => b.score.total - a.score.total);
}
