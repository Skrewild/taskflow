import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Card } from '@shared/ui';
import { useThunkDispatch } from '@shared/lib/store';
import { useDocumentTitle } from '@shared/hooks/useDocumentTitle';
import { profileStatusReset, selectCurrentUser, selectProfileRequest, updateProfile } from '../model/authSlice';
import { ProfileForm } from './ProfileForm';

export function ProfilePage() {
  useDocumentTitle('Profile');
  const dispatch = useThunkDispatch();
  const user = useSelector(selectCurrentUser)!;
  const req = useSelector(selectProfileRequest);

  useEffect(() => () => void dispatch(profileStatusReset()), [dispatch]);

  return (
    <div className="page page--narrow">
      <h1>Profile</h1>
      <Card>
        <ProfileForm
          user={user}
          saving={req.status === 'loading'}
          error={req.status === 'failed' ? req.error : null}
          saved={req.status === 'succeeded'}
          onSave={(patch) => dispatch(updateProfile(patch))}
        />
      </Card>
    </div>
  );
}
