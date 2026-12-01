export type WeekendDay = 'saturday' | 'sunday';

export type SnowStatus =
  | '적설 확인'
  | '눈 예보'
  | '눈 남아 있을 가능성'
  | '눈 없음';

export type Difficulty = '초급' | '중급' | '상급';

export type Region = '강원' | '충청/전라' | '경상' | '수도권/경기' | '제주';

export type DataKind = 'observed' | 'forecast' | 'estimated' | 'unconfirmed';

export type WeatherStationType = 'summit' | 'nearby_station';

export interface DataSourceInfo {
  sourceName: string;
  observedOrIssuedAt: string;
  kind: DataKind;
  stationName?: string;
  stationType?: WeatherStationType;
}

export interface DayWeatherForecast {
  dateLabel: string; // e.g., "12.05 (토)"
  condition: '맑음' | '구름많음' | '흐림' | '눈' | '비/눈';
  tempMin: number;
  tempMax: number;
  feelsLikeMin: number;
  feelsLikeMax: number;
  windSpeedMs: number;
  gustSpeedMs: number;
  precipitationProb: number;
  sunrise: string;
  sunset: string;
  source: DataSourceInfo;
}

export interface SnowObservation {
  currentDepthCm: number | null; // null이면 관측 데이터 없음
  recentSnowfall: boolean | null; // null이면 확인 불가
  recentSnowfallNote: string;
  snowRetentionLikelihood: '높음' | '보통' | '낮음' | '확인 불가';
  source: DataSourceInfo;
}

export interface TrailControlInfo {
  status: '정상개방' | '부분통제' | '전면통제' | '확인 필요';
  note: string;
  source: DataSourceInfo;
}

export interface RecommendedCourse {
  name: string;
  distanceKm: number;
  durationHours: number;
  durationLabel: string;
  difficulty: Difficulty;
  description: string;
}

export interface AccessibilityFromBusan {
  distanceKm: number;
  driveTimeHours: number;
  driveTimeLabel: string;
}

export interface MountainData {
  id: string;
  name: string;
  elevationM: number;
  region: Region;
  locationLabel: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  imageUrl: string;
  summary: string;
  snowStatus: Record<WeekendDay, SnowStatus>;
  snowObservation: SnowObservation;
  weather: Record<WeekendDay, DayWeatherForecast>;
  trailControl: TrailControlInfo;
  accessibility: AccessibilityFromBusan;
  course: RecommendedCourse;
  winterGear: string[];
  cautions: string[];
  recommendationReasons: string[];
}

export interface ScoreBreakdown {
  currentSnow: number; // max 30
  recentSnow: number; // max 20
  weekendTemp: number; // max 15
  weekendWeather: number; // max 15
  windSafety: number; // max 10
  accessibilityCourse: number; // max 10
  total: number; // max 100
  hasWarning: boolean;
  warningMessages: string[];
}

export interface ScoredMountain extends MountainData {
  score: ScoreBreakdown;
}
