'use client';

import { useMemo, useState } from 'react';
import {
  Difficulty,
  MountainData,
  Region,
  SnowStatus,
} from '@/types/mountain';
import { getScoredMountains } from '@/lib/scoring';
import { DATA_METADATA } from '@/data/mountains';
import { MountainCard } from './MountainCard';
import { Calendar, Filter, MountainSnow, RotateCcw } from 'lucide-react';

interface WeekendSnowDashboardProps {
  mountains: MountainData[];
}

type DurationFilter = '전체' | '3시간 이하' | '3~5시간' | '5시간 이상';

const REGIONS: ('전체' | Region)[] = [
  '전체',
  '강원',
  '충청/전라',
  '경상',
  '수도권/경기',
  '제주',
];
const DIFFICULTIES: ('전체' | Difficulty)[] = ['전체', '초급', '중급', '상급'];
const DURATIONS: DurationFilter[] = [
  '전체',
  '3시간 이하',
  '3~5시간',
  '5시간 이상',
];
const SNOW_STATUSES: ('전체' | SnowStatus)[] = [
  '전체',
  '적설 확인',
  '눈 예보',
  '눈 남아 있을 가능성',
  '눈 없음',
];

export function WeekendSnowDashboard({ mountains }: WeekendSnowDashboardProps) {
  const [regionFilter, setRegionFilter] = useState<'전체' | Region>('전체');
  const [difficultyFilter, setDifficultyFilter] = useState<'전체' | Difficulty>(
    '전체'
  );
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('전체');
  const [snowFilter, setSnowFilter] = useState<'전체' | SnowStatus>('전체');

  const scoredMountains = useMemo(
    () => getScoredMountains(mountains, 'saturday'),
    [mountains]
  );

  const filteredMountains = useMemo(() => {
    return scoredMountains.filter((m) => {
      if (regionFilter !== '전체' && m.region !== regionFilter) return false;
      if (
        difficultyFilter !== '전체' &&
        m.course.difficulty !== difficultyFilter
      )
        return false;
      if (snowFilter !== '전체' && m.snowStatus.saturday !== snowFilter)
        return false;

      if (durationFilter === '3시간 이하' && m.course.durationHours > 3)
        return false;
      if (
        durationFilter === '3~5시간' &&
        (m.course.durationHours <= 3 || m.course.durationHours > 5)
      )
        return false;
      if (durationFilter === '5시간 이상' && m.course.durationHours <= 5)
        return false;

      return true;
    });
  }, [
    scoredMountains,
    regionFilter,
    difficultyFilter,
    durationFilter,
    snowFilter,
  ]);

  const hasActiveFilter =
    regionFilter !== '전체' ||
    difficultyFilter !== '전체' ||
    durationFilter !== '전체' ||
    snowFilter !== '전체';

  const resetFilters = () => {
    setRegionFilter('전체');
    setDifficultyFilter('전체');
    setDurationFilter('전체');
    setSnowFilter('전체');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50/70 via-white to-slate-50">
      {/* 상단 헤더 */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-sm">
                <MountainSnow className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold tracking-tight text-slate-900">
                    주말설산
                  </span>
                  {DATA_METADATA.isTestData && (
                    <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                      테스트 데이터
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  오늘 {DATA_METADATA.todayLabel}
                </p>
              </div>
            </div>
          </div>

          {/* 마지막 업데이트 시각 */}
          <div className="text-left sm:text-right text-[11px] text-slate-400">
            <div>마지막 업데이트</div>
            <div className="font-medium text-slate-500">
              {DATA_METADATA.lastUpdated}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* 메인 제목 */}
        <section className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 bg-sky-100/70 px-3 py-1 rounded-full">
            <Calendar className="w-3.5 h-3.5" />
            <span>
              {DATA_METADATA.weekendDates.saturday} ·{' '}
              {DATA_METADATA.weekendDates.sunday} 설산 추천
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            이번 주말, 눈꽃 산행 어디로 갈까?
          </h1>
          <p className="text-sm text-slate-600">
            적설 관측·주말 기상·산행 안전성·부산 출발 접근성을 종합해 100점
            기준으로 추천합니다.
          </p>
        </section>

        {/* 필터 영역 */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Filter className="w-3.5 h-3.5 text-sky-600" />
              <span>산행 조건 필터</span>
            </div>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                초기화
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                지역
              </label>
              <select
                value={regionFilter}
                onChange={(e) =>
                  setRegionFilter(e.target.value as '전체' | Region)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                난이도
              </label>
              <select
                value={difficultyFilter}
                onChange={(e) =>
                  setDifficultyFilter(e.target.value as '전체' | Difficulty)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                예상 산행시간
              </label>
              <select
                value={durationFilter}
                onChange={(e) =>
                  setDurationFilter(e.target.value as DurationFilter)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                적설 상태
              </label>
              <select
                value={snowFilter}
                onChange={(e) =>
                  setSnowFilter(e.target.value as '전체' | SnowStatus)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {SNOW_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* 추천 산 목록 */}
        <section className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              총 <strong className="text-slate-800">{filteredMountains.length}</strong>
              개의 산 추천 (설산 점수 순)
            </span>
            <span className="md:hidden">
              업데이트: {DATA_METADATA.lastUpdated}
            </span>
          </div>

          {filteredMountains.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-700">
                선택한 조건에 맞는 산이 없습니다.
              </p>
              <p className="text-xs text-slate-500">
                필터 조건을 완화하거나 초기화해 보세요.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMountains.map((mountain, idx) => (
                <MountainCard
                  key={mountain.id}
                  mountain={mountain}
                  rank={idx + 1}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
