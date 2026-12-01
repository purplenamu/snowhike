import Link from 'next/link';
import { ScoredMountain } from '@/types/mountain';
import { SnowStatusBadge } from './SnowStatusBadge';
import {
  AlertTriangle,
  Car,
  Clock,
  CloudRain,
  MapPin,
  Mountain,
  Thermometer,
  Wind,
} from 'lucide-react';

interface MountainCardProps {
  mountain: ScoredMountain;
  rank: number;
}

export function MountainCard({ mountain, rank }: MountainCardProps) {
  const satWeather = mountain.weather.saturday;
  const sunWeather = mountain.weather.sunday;
  const snowStatus = mountain.snowStatus.saturday;
  const { score } = mountain;

  return (
    <Link
      href={`/mountains/${mountain.id}`}
      className="group block bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-sky-300 transition-all overflow-hidden"
    >
      <div className="flex flex-col md:flex-row">
        {/* 대표 설경 이미지 */}
        <div className="relative w-full md:w-64 h-48 md:h-auto shrink-0 bg-slate-100 overflow-hidden">
          <img
            src={mountain.imageUrl}
            alt={`${mountain.name} 설경`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg text-xs font-bold">
            <span>#{rank}</span>
          </div>
          <div className="absolute bottom-3 left-3">
            <SnowStatusBadge status={snowStatus} />
          </div>
        </div>

        {/* 카드 본문 */}
        <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div>
            {/* 상단: 산 이름, 높이, 지역, 추천 점수 */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                    {mountain.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                    <Mountain className="w-3.5 h-3.5 text-sky-600" />
                    {mountain.elevationM.toLocaleString()}m
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1 text-xs sm:text-sm text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {mountain.region} · {mountain.locationLabel}
                  </span>
                </p>
              </div>

              {/* 설산 추천 점수 */}
              <div className="shrink-0 text-right bg-sky-50 border border-sky-100 rounded-xl px-3 py-1.5">
                <div className="text-[11px] font-medium text-sky-700">
                  설산 점수
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-sky-700 leading-tight">
                  {score.total}
                  <span className="text-xs font-semibold text-sky-500 ml-0.5">
                    /100
                  </span>
                </div>
              </div>
            </div>

            {/* 위험 기상 / 입산통제 경고 */}
            {score.hasWarning && (
              <div className="mt-2.5 flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-3 py-2 text-xs font-medium">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  {score.warningMessages.map((msg, idx) => (
                    <div key={idx}>{msg}</div>
                  ))}
                </div>
              </div>
            )}

            {/* 주말 날짜별 날씨 요약 (토/일) */}
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[satWeather, sunWeather].map((w, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50/80 border border-slate-100 rounded-xl p-2.5 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sky-700">
                      {w.dateLabel}
                    </span>
                    <span className="font-medium text-slate-800">
                      {w.condition}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Thermometer className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      {w.tempMin}° / {w.tempMax}°C
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Wind className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      {w.windSpeedMs}m/s
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CloudRain className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      {w.precipitationProb}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* 추천 이유 */}
            <p className="mt-3 text-xs sm:text-sm text-slate-600 line-clamp-2">
              <span className="font-semibold text-slate-800 mr-1.5">
                추천 이유:
              </span>
              {mountain.recommendationReasons[0]}
            </p>
          </div>

          {/* 하단 메타 정보: 난이도, 예상 산행시간, 부산 출발 */}
          <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                난이도: {mountain.course.difficulty}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {mountain.course.durationLabel}
              </span>
            </div>
            <div className="inline-flex items-center gap-1 text-sky-700 font-medium">
              <Car className="w-3.5 h-3.5" />
              {mountain.accessibility.driveTimeLabel}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
