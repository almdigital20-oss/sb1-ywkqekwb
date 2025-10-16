import { useState } from 'react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Dashboard } from './Dashboard';
import { Students } from './Students';
import { Workouts } from './Workouts';
import { Subscriptions } from './Subscriptions';
import { Progress } from './Progress';
import { Settings } from '../Settings';

export function AdminApp() {
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'students' | 'workouts' | 'subscriptions' | 'progress' | 'settings'>('dashboard');

  return (
    <AdminLayout currentPage={currentPage} onNavigate={setCurrentPage}>
      {currentPage === 'dashboard' && <Dashboard />}
      {currentPage === 'students' && <Students />}
      {currentPage === 'workouts' && <Workouts />}
      {currentPage === 'subscriptions' && <Subscriptions />}
      {currentPage === 'progress' && <Progress />}
      {currentPage === 'settings' && <Settings />}
    </AdminLayout>
  );
}
