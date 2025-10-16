import { useEffect, useState } from 'react';
import { supabase, Student, Subscription } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Users, Dumbbell, Bell, Calendar, CreditCard, CheckCircle2, XCircle, AlertTriangle, X } from 'lucide-react';

export function Dashboard() {
  const { user, profile } = useAuth();
  const [showPaymentBanner, setShowPaymentBanner] = useState(false);
  const [stats, setStats] = useState({
    totalStudents: 0,
    subscribedStudents: 0,
    activeWorkouts: 0,
    upcomingDues: 0
  });
  const [alerts, setAlerts] = useState<Array<{ studentName: string; dueDate: string; daysLeft: number }>>([]);
  const [recentStudents, setRecentStudents] = useState<Array<{
    id: string;
    full_name: string;
    email: string;
    created_at: string;
    hasWorkoutToday: boolean;
    completedToday: boolean;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  useEffect(() => {
    if (profile?.payment_failed && profile.subscription_plan !== 'lifetime') {
      setShowPaymentBanner(true);
    } else {
      setShowPaymentBanner(false);
    }
  }, [profile]);

  const loadDashboardData = async () => {
    try {
      const { data: students } = await supabase
        .from('students')
        .select('*')
        .eq('admin_id', user?.id)
        .eq('is_active', true);

      const { data: workouts } = await supabase
        .from('workouts')
        .select('student_id')
        .eq('admin_id', user?.id);

      const uniqueStudentsWithWorkouts = new Set(workouts?.map(w => w.student_id) || []);

      const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('*, students(full_name)')
        .eq('admin_id', user?.id)
        .eq('status', 'active')
        .order('due_date', { ascending: true });

      const activeSubscriptionsCount = subscriptions?.length || 0;

      const today = new Date();
      const upcomingAlerts: Array<{ studentName: string; dueDate: string; daysLeft: number }> = [];
      let upcomingCount = 0;

      subscriptions?.forEach((sub: Subscription & { students: Student }) => {
        const dueDate = new Date(sub.due_date);
        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays >= 0 && diffDays <= 7) {
          upcomingCount++;
          upcomingAlerts.push({
            studentName: sub.students.full_name,
            dueDate: sub.due_date,
            daysLeft: diffDays
          });
        }
      });

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { data: recentStudentsData } = await supabase
        .from('students')
        .select('*')
        .eq('admin_id', user?.id)
        .eq('is_active', true)
        .gte('created_at', sevenDaysAgo.toISOString())
        .order('created_at', { ascending: false });

      const todayStr = today.toISOString().split('T')[0];
      const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][today.getDay()];

      const recentWithWorkouts = await Promise.all(
        (recentStudentsData || []).map(async (student) => {
          const { data: todayWorkouts } = await supabase
            .from('workouts')
            .select('id')
            .eq('student_id', student.id)
            .eq('day_of_week', dayOfWeek);

          const hasWorkoutToday = (todayWorkouts?.length || 0) > 0;

          let completedToday = false;
          if (hasWorkoutToday && todayWorkouts && todayWorkouts.length > 0) {
            const { data: completions } = await supabase
              .from('workout_completions')
              .select('id')
              .eq('student_id', student.id)
              .eq('completed_date', todayStr);

            completedToday = (completions?.length || 0) > 0;
          }

          return {
            id: student.id,
            full_name: student.full_name,
            email: student.email,
            created_at: student.created_at,
            hasWorkoutToday,
            completedToday
          };
        })
      );

      setStats({
        totalStudents: students?.length || 0,
        subscribedStudents: activeSubscriptionsCount,
        activeWorkouts: uniqueStudentsWithWorkouts.size,
        upcomingDues: upcomingCount
      });

      setAlerts(upcomingAlerts);
      setRecentStudents(recentWithWorkouts);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Visão geral do sistema</p>
      </div>

      {showPaymentBanner && (
        <div className="bg-red-50 border-2 border-red-400 rounded-lg p-4 flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-red-900 mb-1">
                Pagamento Não Processado
              </h3>
              <p className="text-red-700 mb-3">
                Identificamos um problema com o processamento do seu último pagamento.
                Para continuar usando o sistema sem interrupções, por favor atualize suas informações de pagamento.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={() => {
                    window.open('https://billing.stripe.com/p/login/test_YOUR_LOGIN_LINK', '_blank');
                  }}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Atualizar Forma de Pagamento
                </Button>
                <a
                  href="mailto:suporte@fitmanage.com.br"
                  className="px-4 py-2 text-red-700 hover:text-red-900 font-medium"
                >
                  Entrar em Contato
                </a>
              </div>
              {profile?.payment_failed_date && (
                <p className="text-sm text-red-600 mt-2">
                  Data da tentativa: {new Date(profile.payment_failed_date).toLocaleDateString('pt-BR')}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={() => setShowPaymentBanner(false)}
            className="p-1 text-red-600 hover:text-red-800 rounded-lg hover:bg-red-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Alunos Cadastrados</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalStudents}</p>
            </div>
            <div className="p-3 bg-[#4A5D4F] bg-opacity-10 rounded-full">
              <Users className="w-8 h-8 text-[#4A5D4F]" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Alunos Assinantes</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.subscribedStudents}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <CreditCard className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Treinos Ativos</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.activeWorkouts}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Dumbbell className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Próximos Vencimentos</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.upcomingDues}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <Calendar className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </Card>
      </div>

      {recentStudents.length > 0 && (
        <Card>
          <div className="flex items-center space-x-2 mb-4">
            <Users className="w-5 h-5 text-[#4A5D4F]" />
            <h2 className="text-xl font-bold text-gray-900">Alunos Recentes (Últimos 7 dias)</h2>
          </div>
          <div className="space-y-2">
            {recentStudents.map((student) => (
              <div
                key={student.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{student.full_name}</p>
                  <p className="text-sm text-gray-600">{student.email}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Cadastrado em {formatDate(student.created_at)}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  {student.hasWorkoutToday ? (
                    student.completedToday ? (
                      <div className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-full">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-xs font-medium">Treino Completo</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full">
                        <Dumbbell className="w-4 h-4" />
                        <span className="text-xs font-medium">Treino Pendente</span>
                      </div>
                    )
                  ) : (
                    <div className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-600 rounded-full">
                      <XCircle className="w-4 h-4" />
                      <span className="text-xs font-medium">Sem Treino Hoje</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {alerts.length > 0 && (
        <Card>
          <div className="flex items-center space-x-2 mb-3">
            <Bell className="w-5 h-5 text-orange-600" />
            <h2 className="text-lg font-bold text-gray-900">Alertas de Vencimento</h2>
          </div>
          <div className="space-y-2">
            {alerts.map((alert, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg"
              >
                <div className="flex items-center space-x-2">
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
                  <div>
                    <p className="font-medium text-gray-900 text-sm">
                      Assinatura de {alert.studentName}
                    </p>
                    <p className="text-xs text-gray-600">
                      Vence em {alert.daysLeft} {alert.daysLeft === 1 ? 'dia' : 'dias'} ({formatDate(alert.dueDate)})
                    </p>
                  </div>
                </div>
                {alert.daysLeft <= 3 && (
                  <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                    Urgente
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
