import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import EmptyState from '../../components/common/EmptyState.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import LeaderboardPanel from '../../components/dashboard/LeaderboardPanel.jsx';
import { dashboardService } from '../../services/dashboard.service.js';

export default function LeaderboardPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLeaderboard() {
      try {
        setLoading(true);
        const result = await dashboardService.leaderboard();
        setItems(result);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load leaderboard.');
      } finally {
        setLoading(false);
      }
    }

    loadLeaderboard();
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Gamification"
        title="Performance Leaderboard"
        description="See who is accelerating fastest through course completions and assessment wins."
      />

      {loading ? (
        <EmptyState title="Loading leaderboard" description="Pulling the latest points and badge standings." />
      ) : (
        <LeaderboardPanel items={items} />
      )}
    </div>
  );
}

