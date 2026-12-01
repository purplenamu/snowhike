import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DATA_METADATA, MOUNTAINS_TEST_DATA } from '@/data/mountains';
import { calculateSnowScore } from '@/lib/scoring';
import { SnowStatusBadge } from '@/components/SnowStatusBadge';
import { WeekendDay } from '@/types/mountain';
import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  Car,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  Mountain,
  ShieldAlert,
  Snowflake,
  Sunrise,
  Sunset,
} from 'lucide-react';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ day?: string }>;
}

const DATA_KIND_LABEL: Record<string, string> = {
  observed: '실제 관측',
  forecast: '기상 예보',
  estimated: '추정 데이터',
  unconfirmed: '미확인',
};

const STATION_TYPE_LABEL: Record<string, string> = {
  summit: '정상 기상',
  nearby_station: '인근 관측소',
};

export default function MountainDetailPage({
  params,
  searchParams,
}: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          산 상세 정보를 불러오는 중...
        </div>
      }
    >
      <MountainDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function MountainDetailContent({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const { day: dayParam } = await searchParams;
  const selectedDay: WeekendDay =
    dayParam === 'sunday' ? 'sunday' : 'saturday';

  const mountain = MOUNTAINS_TEST_DATA.find((m) => m.id === id);
  if (!mountain) {
    notFound();
  }

  const score = calculateSnowScore(mountain, selectedDay);
  const satWeather = mountain.weather.saturday;
  const sunWeather = mountain.weather.sunday;

  const mapEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${
    mountain.coordinates.lng - 0.08
  }%2C${mountain.coordinates.lat - 0.06}%2C${
    mountain.coordinates.lng + 0.08
  }%2C${mountain.coordinates.lat + 0.06}&layer=mapnik&marker=${
    mountain.coordinates.lat
  }%2C${mountain.coordinates.lng}`;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* 상단 네비게이션 */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-sky-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>목록으로</span>
          </Link>
          <div className="flex items-center gap-2">
            {DATA_METADATA.isTestData && (
              <span className="text-[11px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                테스트 데이터
              </span>
            )}
            <span className="text-xs text-slate-500">
              {selectedDay === 'saturday'
                ? DATA_METADATA.weekendDates.saturday
                : DATA_METADATA.weekendDates.sunday}{' '}
              기준
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* 히어로 이미지 및 기본 정보 */}
        <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="relative h-56 sm:h-72 bg-slate-200">
            <img
              src={mountain.imageUrl}
              alt={`${mountain.name} 설경`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <SnowStatusBadge status={mountain.snowStatus[selectedDay]} />
                  <span className="text-xs font-medium bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full">
                    해발 {mountain.elevationM.toLocaleString()}m
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold">
                  {mountain.name}
                </h1>
                <p className="text-xs sm:text-sm text-slate-200 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {mountain.region} · {mountain.locationLabel}
                </p>
              </div>

              <div className="bg-white/95 text-slate-900 rounded-xl px-4 py-2 text-right self-start sm:self-auto shadow-sm">
                <div className="text-[11px] font-semibold text-sky-700">
                  설산 추천 점수
                </div>
                <div className="text-2xl font-extrabold text-sky-700">
                  {score.total}
                  <span className="text-xs font-semibold text-sky-500 ml-0.5">
                    /100
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6 space-y-4">
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {mountain.summary}
            </p>

            {/* 위험 기상 / 입산통제 경고 */}
            {score.hasWarning && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5 text-amber-900 text-xs sm:text-sm">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold">기상 및 안전 경고</div>
                  {score.warningMessages.map((msg, i) => (
                    <div key={i}>• {msg}</div>
                  ))}
                </div>
              </div>
            )}

            {/* 100점 점수 세부 내역 */}
            <div className="bg-sky-50/70 border border-sky-100 rounded-xl p-4">
              <h2 className="text-xs font-bold text-sky-900 mb-2.5">
                추천 점수 세부 내역 (100점 만점)
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="bg-white rounded-lg p-2.5 border border-sky-100">
                  <div className="text-slate-500">현재 적설 관측</div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {score.currentSnow} / 30점
                  </div>
                </div>
                <div className="bg-white rounded-lg p-2.5 border border-sky-100">
                  <div className="text-slate-500">최근 강설 기록</div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {score.recentSnow} / 20점
                  </div>
                </div>
                <div className="bg-white rounded-lg p-2.5 border border-sky-100">
                  <div className="text-slate-500">주말 기온</div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {score.weekendTemp} / 15점
                  </div>
                </div>
                <div className="bg-white rounded-lg p-2.5 border border-sky-100">
                  <div className="text-slate-500">주말 날씨</div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {score.weekendWeather} / 15점
                  </div>
                </div>
                <div className="bg-white rounded-lg p-2.5 border border-sky-100">
                  <div className="text-slate-500">풍속 및 안전</div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {score.windSafety} / 10점
                  </div>
                </div>
                <div className="bg-white rounded-lg p-2.5 border border-sky-100">
                  <div className="text-slate-500">접근성 및 코스</div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {score.accessibilityCourse} / 10점
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 최근 적설 관측 및 유지 가능성 */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <Snowflake className="w-5 h-5 text-sky-600" />
              적설 관측 및 눈 유지 가능성
            </h2>
            <span className="text-[11px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-medium">
              {DATA_KIND_LABEL[mountain.snowObservation.source.kind]} ·{' '}
              {mountain.snowObservation.source.sourceName} (
              {mountain.snowObservation.source.observedOrIssuedAt})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
              <div className="text-xs text-slate-500">현재 적설 관측량</div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                {mountain.snowObservation.currentDepthCm !== null
                  ? `${mountain.snowObservation.currentDepthCm} cm`
                  : '관측 데이터 없음'}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
              <div className="text-xs text-slate-500">최근 강설 여부</div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                {mountain.snowObservation.recentSnowfall === true
                  ? '최근 눈 내림'
                  : mountain.snowObservation.recentSnowfall === false
                  ? '최근 강설 없음'
                  : '확인 불가'}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {mountain.snowObservation.recentSnowfallNote}
              </p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
              <div className="text-xs text-slate-500">눈 유지 가능성</div>
              <div className="text-lg font-bold text-sky-700 mt-1">
                {mountain.snowObservation.snowRetentionLikelihood}
              </div>
            </div>
          </div>
        </section>

        {/* 주말 날짜별 상세 날씨 */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            주말 날짜별 상세 날씨
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[satWeather, sunWeather].map((w, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 p-4 bg-slate-50/60 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    {w.dateLabel} · {w.condition}
                  </span>
                  <span className="text-[11px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md">
                    {w.source.stationType
                      ? STATION_TYPE_LABEL[w.source.stationType]
                      : '예보'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
                  <div>
                    <span className="text-slate-500">기온: </span>
                    <strong>
                      {w.tempMin}° / {w.tempMax}°C
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">체감온도: </span>
                    <strong>
                      {w.feelsLikeMin}° / {w.feelsLikeMax}°C
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">풍속 / 돌풍: </span>
                    <strong>
                      {w.windSpeedMs}m/s (돌풍 {w.gustSpeedMs}m/s)
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">강수확률: </span>
                    <strong>{w.precipitationProb}%</strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Sunrise className="w-3.5 h-3.5 text-amber-500" />
                    일출 {w.sunrise}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Sunset className="w-3.5 h-3.5 text-orange-500" />
                    일몰 {w.sunset}
                  </span>
                </div>

                <div className="text-[11px] text-slate-400">
                  출처: {w.source.sourceName} ({w.source.observedOrIssuedAt})
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 추천 등산 코스 & 통제 여부 */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <Compass className="w-5 h-5 text-sky-600" />
              추천 등산 코스
            </h2>
            <div className="text-sm font-bold text-sky-800">
              {mountain.course.name}
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              {mountain.course.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-medium inline-flex items-center gap-1">
                <Mountain className="w-3.5 h-3.5" />
                거리 {mountain.course.distanceKm}km
              </span>
              <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-medium inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {mountain.course.durationLabel}
              </span>
              <span className="bg-sky-50 text-sky-800 px-2.5 py-1 rounded-lg font-medium">
                난이도 {mountain.course.difficulty}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex items-center gap-1.5">
              <Car className="w-4 h-4 text-sky-600" />
              <span>
                {mountain.accessibility.driveTimeLabel} (약{' '}
                {mountain.accessibility.distanceKm}km)
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-sky-600" />
              등산로 통제 여부
            </h2>
            <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
              상태: {mountain.trailControl.status}
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              {mountain.trailControl.note}
            </p>
            <div className="text-[11px] text-slate-400">
              출처: {mountain.trailControl.source.sourceName} (
              {mountain.trailControl.source.observedOrIssuedAt})
            </div>
          </div>
        </section>

        {/* 추천 이유, 준비물, 주의사항 */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-sky-600" />
              추천 이유
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {mountain.recommendationReasons.map((r, i) => (
                <li key={i}>• {r}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Backpack className="w-4 h-4 text-sky-600" />
              겨울 산행 준비물
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {mountain.winterGear.map((g, i) => (
                <li key={i}>• {g}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              산행 주의사항
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {mountain.cautions.map((c, i) => (
                <li key={i}>• {c}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* 위치 지도 */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            위치 지도
          </h2>
          <div className="w-full h-64 sm:h-80 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <iframe
              title={`${mountain.name} 위치 지도`}
              src={mapEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </section>
      </main>
    </div>
  );
}
