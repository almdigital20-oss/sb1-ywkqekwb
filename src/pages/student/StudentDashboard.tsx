import { useEffect, useState } from 'react';
import { supabase, Student, Workout, WorkoutCompletion, WeightLog, DailyNote } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Modal } from '../../components/ui/Modal';
import { Settings } from '../Settings';
import {
  Dumbbell as DumbbellIcon,
  CheckCircle2,
  Circle,
  Calendar,
  Scale,
  FileText,
  Plus,
  Edit2,
  Trash2,
  LogOut,
  Settings as SettingsIcon
} from 'lucide-react';

const DAYS_MAP = {
  0: 'sunday',
  1: 'monday',
  2: 'tuesday',
  3: 'wednesday',
  4: 'thursday',
  5: 'friday',
  6: 'saturday'
};

const DAYS_LABELS = {
  monday: 'Segunda-feira',
  tuesday: 'Terça-feira',
  wednesday: 'Quarta-feira',
  thursday: 'Quinta-feira',
  friday: 'Sexta-feira',
  saturday: 'Sábado',
  sunday: 'Domingo'
};

type WorkoutWithCompletion = Workout & { completed: boolean };

export function StudentDashboard() {
  const { user, signOut } = useAuth();
  const [student, setStudent] = useState<Student | null>(null);
  const [todayWorkouts, setTodayWorkouts] = useState<WorkoutWithCompletion[]>([]);
  const [weekWorkouts, setWeekWorkouts] = useState<{ [key: string]: WorkoutWithCompletion[] }>({});
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([]);
  const [todayNote, setTodayNote] = useState<DailyNote | null>(null);
  const [loading, setLoading] = useState(true);
  const [weightModalOpen, setWeightModalOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [weightForm, setWeightForm] = useState({ weight: '', date: '' });
  const [noteForm, setNoteForm] = useState('');
  const [editingWeight, setEditingWeight] = useState<WeightLog | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (user) {
      loadStudentData();
    }
  }, [user]);

  const loadStudentData = async () => {
    try {
      const { data: studentData, error: studentError } = await supabase
        .from('students')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (studentError) throw studentError;
      if (!studentData) {
        setLoading(false);
        return;
      }

      setStudent(studentData);

      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      const dayOfWeek = DAYS_MAP[today.getDay() as keyof typeof DAYS_MAP];

      const [workoutsRes, completionsRes, weightsRes, noteRes] = await Promise.all([
        supabase
          .from('workouts')
          .select('*')
          .eq('student_id', studentData.id)
          .order('order_index'),
        supabase
          .from('workout_completions')
          .select('*')
          .eq('student_id', studentData.id)
          .eq('completed_date', todayStr),
        supabase
          .from('weight_logs')
          .select('*')
          .eq('student_id', studentData.id)
          .order('log_date', { ascending: false })
          .limit(10),
        supabase
          .from('daily_notes')
          .select('*')
          .eq('student_id', studentData.id)
          .eq('note_date', todayStr)
          .maybeSingle()
      ]);

      if (workoutsRes.error) throw workoutsRes.error;
      if (completionsRes.error) throw completionsRes.error;
      if (weightsRes.error) throw weightsRes.error;

      const completedIds = new Set(
        completionsRes.data?.map((c: WorkoutCompletion) => c.workout_id) || []
      );

      const allWorkouts = workoutsRes.data || [];
      const workoutsWithCompletion = allWorkouts.map(w => ({
        ...w,
        completed: completedIds.has(w.id)
      }));

      const todayWorkoutsFiltered = workoutsWithCompletion.filter(w => w.day_of_week === dayOfWeek);
      setTodayWorkouts(todayWorkoutsFiltered);

      const grouped: { [key: string]: WorkoutWithCompletion[] } = {};
      workoutsWithCompletion.forEach(workout => {
        if (!grouped[workout.day_of_week]) {
          grouped[workout.day_of_week] = [];
        }
        grouped[workout.day_of_week].push(workout);
      });
      setWeekWorkouts(grouped);

      setWeightLogs(weightsRes.data || []);
      setTodayNote(noteRes.data);
      if (noteRes.data) {
        setNoteForm(noteRes.data.content);
      }
    } catch (error) {
      console.error('Error loading student data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleWorkoutCompletion = async (workoutId: string, currentlyCompleted: boolean) => {
    if (!student) return;

    const today = new Date().toISOString().split('T')[0];

    try {
      if (currentlyCompleted) {
        await supabase
          .from('workout_completions')
          .delete()
          .eq('workout_id', workoutId)
          .eq('student_id', student.id)
          .eq('completed_date', today);
      } else {
        await supabase
          .from('workout_completions')
          .insert([{
            workout_id: workoutId,
            student_id: student.id,
            completed_date: today
          }]);
      }

      loadStudentData();
    } catch (error) {
      console.error('Error toggling completion:', error);
    }
  };

  const handleWeightSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;

    try {
      const weightData = {
        student_id: student.id,
        weight_kg: parseFloat(weightForm.weight),
        log_date: weightForm.date
      };

      if (editingWeight) {
        const { error } = await supabase
          .from('weight_logs')
          .update(weightData)
          .eq('id', editingWeight.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('weight_logs')
          .insert([weightData]);
        if (error) throw error;
      }

      setWeightModalOpen(false);
      setEditingWeight(null);
      setWeightForm({ weight: '', date: '' });
      loadStudentData();
    } catch (error) {
      console.error('Error saving weight:', error);
      alert('Erro ao salvar peso');
    }
  };

  const handleDeleteWeight = async (id: string) => {
    if (!confirm('Deseja excluir este registro?')) return;

    try {
      const { error } = await supabase
        .from('weight_logs')
        .delete()
        .eq('id', id);
      if (error) throw error;
      loadStudentData();
    } catch (error) {
      console.error('Error deleting weight:', error);
    }
  };

  const handleNoteSave = async () => {
    if (!student) return;

    const today = new Date().toISOString().split('T')[0];

    try {
      if (todayNote) {
        if (noteForm.trim() === '') {
          await supabase
            .from('daily_notes')
            .delete()
            .eq('id', todayNote.id);
        } else {
          await supabase
            .from('daily_notes')
            .update({ content: noteForm })
            .eq('id', todayNote.id);
        }
      } else {
        if (noteForm.trim() !== '') {
          await supabase
            .from('daily_notes')
            .insert([{
              student_id: student.id,
              note_date: today,
              content: noteForm
            }]);
        }
      }

      setNoteModalOpen(false);
      loadStudentData();
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Erro ao salvar observação');
    }
  };

  const getCompletedCount = () => {
    return todayWorkouts.filter(w => w.completed).length;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Carregando...</div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <div className="text-center py-8">
            <DumbbellIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Perfil não encontrado
            </h2>
            <p className="text-gray-600 mb-4">
              Você ainda não foi cadastrado como aluno
            </p>
            <Button onClick={signOut}>Sair</Button>
          </div>
        </Card>
      </div>
    );
  }

  const completedCount = getCompletedCount();
  const totalCount = todayWorkouts.length;

  if (showSettings) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-[#2A3D2F] text-white p-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Configurações</h1>
              <p className="text-gray-300 mt-1">Gerencie sua conta</p>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" onClick={() => setShowSettings(false)} className="text-white hover:bg-gray-700">
                Voltar
              </Button>
              <Button variant="ghost" onClick={signOut} className="text-white hover:bg-gray-700">
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto p-6">
          <Settings />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-[#2A3D2F] text-white p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img src="/GYMpulse (2).png" alt="GymPulse" className="h-8" />
            <div>
              <h1 className="text-2xl font-bold">Olá, {student.full_name}</h1>
              <p className="text-gray-300 mt-1">Seu treino de hoje</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" onClick={() => setShowSettings(true)} className="text-white hover:bg-gray-700">
              <SettingsIcon className="w-5 h-5" />
            </Button>
            <Button variant="ghost" onClick={signOut} className="text-white hover:bg-gray-700">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        {totalCount === 0 ? (
          <Card>
            <div className="text-center py-12">
              <DumbbellIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhum treino para hoje
              </h3>
              <p className="text-gray-600">
                Aproveite para descansar ou entre em contato com seu personal
              </p>
            </div>
          </Card>
        ) : (
          <>
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  {DAYS_LABELS[DAYS_MAP[new Date().getDay() as keyof typeof DAYS_MAP] as keyof typeof DAYS_LABELS]}
                </h2>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Progresso</p>
                  <p className="text-2xl font-bold text-[#4A5D4F]">
                    {completedCount}/{totalCount}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {todayWorkouts.map((workout) => (
                  <div
                    key={workout.id}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      workout.completed
                        ? 'bg-green-50 border-green-300'
                        : 'bg-white border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-lg">{workout.exercise_name}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {workout.muscle_group}
                        </p>
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-700">
                          <span className="font-medium">{workout.sets} séries</span>
                          <span>•</span>
                          <span className="font-medium">{workout.reps} reps</span>
                          <span>•</span>
                          <span>{workout.rest_seconds}s descanso</span>
                        </div>
                        {workout.notes && (
                          <p className="text-sm text-gray-600 mt-2 italic">{workout.notes}</p>
                        )}
                      </div>
                      <button
                        onClick={() => toggleWorkoutCompletion(workout.id, workout.completed)}
                        className="ml-4 flex-shrink-0"
                      >
                        {workout.completed ? (
                          <CheckCircle2 className="w-8 h-8 text-green-600" />
                        ) : (
                          <Circle className="w-8 h-8 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {completedCount > 0 && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-800 font-medium text-center">
                    {completedCount === totalCount
                      ? '🎉 Parabéns! Você concluiu todos os exercícios de hoje!'
                      : `💪 Continue assim! ${completedCount} de ${totalCount} exercícios concluídos`
                    }
                  </p>
                </div>
              )}
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-purple-600" />
                  <h2 className="text-xl font-bold text-gray-900">Observação do Treino</h2>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => setNoteModalOpen(true)}
                  className="text-sm"
                >
                  {todayNote ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </Button>
              </div>
              {todayNote ? (
                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="text-gray-700">{todayNote.content}</p>
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500">
                  <p>Nenhuma observação registrada para hoje</p>
                  <Button
                    variant="secondary"
                    onClick={() => setNoteModalOpen(true)}
                    className="mt-3"
                  >
                    Adicionar Observação
                  </Button>
                </div>
              )}
            </Card>
          </>
        )}

        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Scale className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-900">Controle de Peso</h2>
            </div>
            <Button
              onClick={() => {
                setEditingWeight(null);
                setWeightForm({ weight: '', date: new Date().toISOString().split('T')[0] });
                setWeightModalOpen(true);
              }}
            >
              <Plus className="w-5 h-5 mr-2" />
              Registrar Peso
            </Button>
          </div>

          {weightLogs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Nenhum registro de peso</p>
            </div>
          ) : (
            <div className="space-y-2">
              {weightLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span className="text-sm text-gray-600">{formatDate(log.log_date)}</span>
                    <span className="font-bold text-gray-900">{log.weight_kg} kg</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setEditingWeight(log);
                        setWeightForm({
                          weight: log.weight_kg.toString(),
                          date: log.log_date
                        });
                        setWeightModalOpen(true);
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteWeight(log.id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center space-x-2 mb-4">
            <Calendar className="w-5 h-5 text-gray-600" />
            <h2 className="text-xl font-bold text-gray-900">Treinos da Semana</h2>
          </div>

          <div className="space-y-4">
            {Object.keys(DAYS_LABELS).map((day) => {
              const dayWorkouts = weekWorkouts[day] || [];
              if (dayWorkouts.length === 0) return null;

              return (
                <div key={day} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-bold text-gray-900 mb-2">
                    {DAYS_LABELS[day as keyof typeof DAYS_LABELS]}
                  </h3>
                  <div className="space-y-2">
                    {dayWorkouts.map((workout) => (
                      <div
                        key={workout.id}
                        className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded"
                      >
                        <span className="text-gray-700">{workout.exercise_name}</span>
                        <span className="text-gray-600">
                          {workout.sets}x{workout.reps}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </main>

      <Modal
        isOpen={weightModalOpen}
        onClose={() => {
          setWeightModalOpen(false);
          setEditingWeight(null);
        }}
        title={editingWeight ? 'Editar Peso' : 'Registrar Peso'}
      >
        <form onSubmit={handleWeightSubmit} className="space-y-4">
          <Input
            label="Peso (kg)"
            type="number"
            step="0.1"
            value={weightForm.weight}
            onChange={(e) => setWeightForm({ ...weightForm, weight: e.target.value })}
            required
          />
          <Input
            label="Data"
            type="date"
            value={weightForm.date}
            onChange={(e) => setWeightForm({ ...weightForm, date: e.target.value })}
            required
          />
          <div className="flex space-x-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingWeight ? 'Salvar' : 'Registrar'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setWeightModalOpen(false);
                setEditingWeight(null);
              }}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        title="Observação do Treino"
      >
        <div className="space-y-4">
          <Textarea
            label="Observação"
            rows={6}
            value={noteForm}
            onChange={(e) => setNoteForm(e.target.value)}
            placeholder="Como foi o treino hoje? Registre suas observações..."
          />
          <div className="flex space-x-3">
            <Button onClick={handleNoteSave} className="flex-1">
              Salvar
            </Button>
            <Button
              variant="secondary"
              onClick={() => setNoteModalOpen(false)}
            >
              Cancelar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
