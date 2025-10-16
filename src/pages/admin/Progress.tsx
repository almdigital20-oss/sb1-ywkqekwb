import { useEffect, useState } from 'react';
import { supabase, Student, WeightLog, DailyNote, WorkoutCompletion } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Select';
import { TrendingUp, Calendar, FileText, CheckCircle2 } from 'lucide-react';

export function Progress() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([]);
  const [dailyNotes, setDailyNotes] = useState<DailyNote[]>([]);
  const [completionStats, setCompletionStats] = useState({ completed: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'week' | 'month' | 'all'>('month');

  useEffect(() => {
    if (user) {
      loadStudents();
    }
  }, [user]);

  useEffect(() => {
    if (selectedStudent) {
      loadStudentProgress();
    }
  }, [selectedStudent, period]);

  const loadStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('admin_id', user?.id)
        .eq('is_active', true)
        .order('full_name');

      if (error) throw error;
      setStudents(data || []);
      if (data && data.length > 0) {
        setSelectedStudent(data[0].id);
      }
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStudentProgress = async () => {
    if (!selectedStudent) return;

    try {
      const startDate = getStartDate();

      const [weightsRes, notesRes, workoutsRes, completionsRes] = await Promise.all([
        supabase
          .from('weight_logs')
          .select('*')
          .eq('student_id', selectedStudent)
          .gte('log_date', startDate)
          .order('log_date', { ascending: false }),
        supabase
          .from('daily_notes')
          .select('*')
          .eq('student_id', selectedStudent)
          .gte('note_date', startDate)
          .order('note_date', { ascending: false }),
        supabase
          .from('workouts')
          .select('id')
          .eq('student_id', selectedStudent),
        supabase
          .from('workout_completions')
          .select('*')
          .eq('student_id', selectedStudent)
          .gte('completed_date', startDate)
      ]);

      if (weightsRes.error) throw weightsRes.error;
      if (notesRes.error) throw notesRes.error;
      if (workoutsRes.error) throw workoutsRes.error;
      if (completionsRes.error) throw completionsRes.error;

      setWeightLogs(weightsRes.data || []);
      setDailyNotes(notesRes.data || []);

      const totalWorkouts = workoutsRes.data?.length || 0;
      const uniqueCompletions = new Set(
        completionsRes.data?.map((c: WorkoutCompletion) => c.workout_id) || []
      );

      setCompletionStats({
        total: totalWorkouts,
        completed: uniqueCompletions.size
      });
    } catch (error) {
      console.error('Error loading progress:', error);
    }
  };

  const getStartDate = () => {
    const today = new Date();
    if (period === 'week') {
      today.setDate(today.getDate() - 7);
    } else if (period === 'month') {
      today.setMonth(today.getMonth() - 1);
    } else {
      return '1900-01-01';
    }
    return today.toISOString().split('T')[0];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getCompletionPercentage = () => {
    if (completionStats.total === 0) return 0;
    return Math.round((completionStats.completed / completionStats.total) * 100);
  };

  const getWeightChange = () => {
    if (weightLogs.length < 2) return null;
    const latest = weightLogs[0].weight_kg;
    const oldest = weightLogs[weightLogs.length - 1].weight_kg;
    const diff = latest - oldest;
    return {
      value: Math.abs(diff),
      type: diff > 0 ? 'gain' : diff < 0 ? 'loss' : 'stable'
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Carregando...</div>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Progresso dos Alunos</h1>
        <Card>
          <div className="text-center py-12">
            <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum aluno cadastrado
            </h3>
            <p className="text-gray-600">
              Cadastre alunos primeiro para acompanhar o progresso
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const weightChange = getWeightChange();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Progresso dos Alunos</h1>
        <p className="text-gray-600 mt-1">Acompanhe a evolução dos seus alunos</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <Select
            label="Selecionar Aluno"
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
            options={students.map(s => ({ value: s.id, label: s.full_name }))}
          />
        </Card>

        <Card>
          <Select
            label="Período"
            value={period}
            onChange={(e) => setPeriod(e.target.value as 'week' | 'month' | 'all')}
            options={[
              { value: 'week', label: 'Última Semana' },
              { value: 'month', label: 'Último Mês' },
              { value: 'all', label: 'Todo o Período' }
            ]}
          />
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Taxa de Conclusão</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {getCompletionPercentage()}%
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {completionStats.completed} de {completionStats.total} exercícios
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Registros de Peso</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{weightLogs.length}</p>
              {weightChange && (
                <p className="text-xs text-gray-500 mt-1">
                  {weightChange.type === 'gain' && `+${weightChange.value.toFixed(1)}kg`}
                  {weightChange.type === 'loss' && `-${weightChange.value.toFixed(1)}kg`}
                  {weightChange.type === 'stable' && 'Sem alteração'}
                </p>
              )}
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <TrendingUp className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Observações</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{dailyNotes.length}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <FileText className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">Histórico de Peso</h2>
          </div>
          {weightLogs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Nenhum registro de peso encontrado</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {weightLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span className="text-sm text-gray-600">{formatDate(log.log_date)}</span>
                  </div>
                  <span className="font-bold text-gray-900">{log.weight_kg} kg</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center space-x-2 mb-4">
            <FileText className="w-5 h-5 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">Observações Diárias</h2>
          </div>
          {dailyNotes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Nenhuma observação encontrada</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {dailyNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-4 bg-purple-50 rounded-lg border border-purple-200"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <Calendar className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-medium text-gray-900">
                      {formatDate(note.note_date)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{note.content}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
