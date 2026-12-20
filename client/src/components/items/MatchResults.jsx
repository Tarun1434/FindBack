import { FiInfo } from 'react-icons/fi';
import LoadingState from '../common/LoadingState';
import EmptyState from '../common/EmptyState';
import Alert from '../common/Alert';
import MatchCard from './MatchCard';

const MatchResults = ({ matches = [], loading = false, error = '', sourceType = 'lost' }) => {
  if (loading) {
    return <LoadingState label="Finding possible matches..." />;
  }

  if (error) {
    return <Alert type="error" message={error} />;
  }

  const targetLabel = sourceType === 'lost' ? 'found' : 'lost';

  if (matches.length === 0) {
    return (
      <EmptyState
        title="No possible matches found yet"
        description={`We compared your report against active ${targetLabel} item reports and found no matching items yet. Check back later as new reports are submitted.`}
        actionLabel={`Browse ${targetLabel === 'found' ? 'Found' : 'Lost'} Items`}
        actionTo={`/${targetLabel}`}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 px-4 py-3 rounded-lg border border-blue-200 bg-blue-50 text-sm text-blue-900">
        <FiInfo className="w-4 h-4 mt-0.5 shrink-0" />
        <p>
          Showing <strong>{matches.length}</strong> possible {targetLabel}{' '}
          {matches.length === 1 ? 'match' : 'matches'} ranked by weighted rule-based scoring.
          Match scores are suggestions only and <strong>do not confirm ownership</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {matches.map((match) => (
          <MatchCard key={match.matchedItemId} match={match} />
        ))}
      </div>
    </div>
  );
};

export default MatchResults;
