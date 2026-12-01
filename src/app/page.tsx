import { MOUNTAINS_TEST_DATA } from '@/data/mountains';
import { WeekendSnowDashboard } from '@/components/WeekendSnowDashboard';

export default function HomePage() {
  return <WeekendSnowDashboard mountains={MOUNTAINS_TEST_DATA} />;
}
