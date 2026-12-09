import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { AsyncView, Card } from '@shared/ui';
import { useDocumentTitle } from '@shared/hooks/useDocumentTitle';
import { useThunkDispatch } from '@shared/lib/store';
import { checkCall, fetchCalls, selectAllCalls, selectCallsError, selectCallsRequest, selectCheckingIds } from '../model/callsSlice';
import { filterCalls, type CallFilter } from '../model/filterCalls';
import { CallsTable } from './CallsTable';

export function CallsPage() {
  useDocumentTitle('Calls');
  const dispatch = useThunkDispatch();
  const calls = useSelector(selectAllCalls);
  const request = useSelector(selectCallsRequest);
  const checkingIds = useSelector(selectCheckingIds);
  const error = useSelector(selectCallsError);
  const [filter, setFilter] = useState<CallFilter>('all');

  useEffect(() => { void dispatch(fetchCalls()); }, [dispatch]);

  const visible = useMemo(() => filterCalls(calls, filter), [calls, filter]);

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1>Call verification</h1>
          <p className="muted">Demo data: the mock API returns prepared results, the detection model is not connected yet.</p>
        </div>
        <select className="input" value={filter} onChange={(e) => setFilter(e.target.value as CallFilter)} aria-label="Filter calls">
          <option value="all">All calls</option>
          <option value="unchecked">Not checked</option>
          <option value="bona_fide">Bona fide</option>
          <option value="synthetic">Synthetic</option>
        </select>
      </div>
      {error && <div className="banner banner--error" role="alert">{error}</div>}
      <Card>
        <AsyncView status={request.status} error={request.error} hasData={calls.length > 0} onRetry={() => dispatch(fetchCalls())} loadingLabel="Loading calls…">
          <CallsTable calls={visible} checkingIds={checkingIds} onCheck={(id) => dispatch(checkCall(id))} />
        </AsyncView>
      </Card>
    </div>
  );
}
