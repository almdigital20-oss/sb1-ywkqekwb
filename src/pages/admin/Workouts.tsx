import { useEffect, useState } from 'react';
import { supabase, Student, Workout, ExerciseLibrary } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { ExerciseLibraryModal } from '../../components/admin/ExerciseLibraryModal';
import { Plus, Edit2, Trash2, Dumbbell as DumbbellIcon, BookOpen } from 'lucide-react';

const DAYS_OF_WEEK = [
  { value: 'monday', label: 'Segunda-feira' },
  { value: 'tuesday', label: 'Terça-feira' },
  { value: 'wednesday', label: 'Quarta-feira' },
  { value: 'thursday', label: 'Quinta-feira' },
  { value: 'friday', label: 'Sexta-feira' },
  { value: 'saturday', label: 'Sábado' },
  { value: 'sunday', label: 'Domingo' }
];

export function Workouts() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [libraryModalOpen, setLibraryModalOpen] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [formData, setFormData] = useState({
    day_of_week: 'monday',
    exercise_name: '',
    muscle_group: '',
    sets: '3',
    reps: '10',
    rest_seconds: '60',
    notes: ''
  });

  useEffect(() => {
    if (user) {
      loadStudents();
    }
  }, [user]);

  useEffect(() => {
    if (selectedStudent) {
      loadWorkouts();
    } else {
      setWorkouts([]);
    }
  }, [selectedStudent]);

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

  const loadWorkouts = async () => {
    if (!selectedStudent) return;

    try {
      const { data, error } = await supabase
        .from('workouts')
        .select('*')
        .eq('student_id', selectedStudent)
        .order('order_index');

      if (error) throw error;
      setWorkouts(data || []);
    } catch (error) {
      console.error('Error loading workouts:', error);
    }
  };

  const handleOpenModal = (workout?: Workout) => {
    if (workout) {
      setEditingWorkout(workout);
      setFormData({
        day_of_week: workout.day_of_week,
        exercise_name: workout.exercise_name,
        muscle_group: workout.muscle_group,
        sets: workout.sets.toString(),
        reps: workout.reps,
        rest_seconds: workout.rest_seconds.toString(),
        notes: workout.notes
      });
    } else {
      setEditingWorkout(null);
      setFormData({
        day_of_week: 'monday',
        exercise_name: '',
        muscle_group: '',
        sets: '3',
        reps: '10',
        rest_seconds: '60',
        notes: ''
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingWorkout(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStudent) {
      alert('Selecione um aluno');
      return;
    }

    try {
      const workoutData = {
        student_id: selectedStudent,
        admin_id: user?.id,
        day_of_week: formData.day_of_week,
        exercise_name: formData.exercise_name,
        muscle_group: formData.muscle_group,
        sets: parseInt(formData.sets),
        reps: formData.reps,
        rest_seconds: parseInt(formData.rest_seconds),
        notes: formData.notes,
        order_index: editingWorkout ? editingWorkout.order_index : workouts.length
      };

      if (editingWorkout) {
        const { error } = await supabase
          .from('workouts')
          .update(workoutData)
          .eq('id', editingWorkout.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('workouts')
          .insert([workoutData]);

        if (error) throw error;

        await supabase
          .from('exercise_library')
          .upsert({
            admin_id: user?.id,
            exercise_name: formData.exercise_name,
            muscle_group: formData.muscle_group,
            default_sets: parseInt(formData.sets),
            default_reps: formData.reps,
            default_rest_seconds: parseInt(formData.rest_seconds),
            notes: formData.notes
          }, {
            onConflict: 'admin_id,exercise_name',
            ignoreDuplicates: true
          });
      }

      handleCloseModal();
      loadWorkouts();
    } catch (error) {
      console.error('Error saving workout:', error);
      alert('Erro ao salvar exercício');
    }
  };

  const handleSelectFromLibrary = (exercise: ExerciseLibrary) => {
    setFormData({
      ...formData,
      exercise_name: exercise.exercise_name,
      muscle_group: exercise.muscle_group,
      sets: exercise.default_sets.toString(),
      reps: exercise.default_reps,
      rest_seconds: exercise.default_rest_seconds.toString(),
      notes: exercise.notes
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este exercício?')) return;

    try {
      const { error } = await supabase
        .from('workouts')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadWorkouts();
    } catch (error) {
      console.error('Error deleting workout:', error);
      alert('Erro ao excluir exercício');
    }
  };

  const groupWorkoutsByDay = () => {
    const grouped: { [key: string]: Workout[] } = {};
    workouts.forEach(workout => {
      if (!grouped[workout.day_of_week]) {
        grouped[workout.day_of_week] = [];
      }
      grouped[workout.day_of_week].push(workout);
    });
    return grouped;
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
        <h1 className="text-3xl font-bold text-gray-900">Treinos</h1>
        <Card>
          <div className="text-center py-12">
            <DumbbellIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum aluno cadastrado
            </h3>
            <p className="text-gray-600">
              Cadastre alunos primeiro para criar treinos
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const groupedWorkouts = groupWorkoutsByDay();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Treinos</h1>
          <p className="text-gray-600 mt-1">Gerencie os treinos dos alunos</p>
        </div>
        <Button onClick={() => handleOpenModal()} disabled={!selectedStudent}>
          <Plus className="w-5 h-5 mr-2" />
          Adicionar Exercício
        </Button>
      </div>

      <Card>
        <Select
          label="Selecionar Aluno"
          value={selectedStudent}
          onChange={(e) => setSelectedStudent(e.target.value)}
          options={[
            { value: '', label: 'Selecione um aluno' },
            ...students.map(s => ({ value: s.id, label: s.full_name }))
          ]}
        />
      </Card>

      {selectedStudent && workouts.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <DumbbellIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum exercício cadastrado
            </h3>
            <p className="text-gray-600 mb-4">
              Comece adicionando exercícios ao treino
            </p>
            <Button onClick={() => handleOpenModal()}>
              <Plus className="w-5 h-5 mr-2" />
              Adicionar Primeiro Exercício
            </Button>
          </div>
        </Card>
      )}

      {selectedStudent && workouts.length > 0 && (
        <div className="space-y-6">
          {DAYS_OF_WEEK.map(day => {
            const dayWorkouts = groupedWorkouts[day.value] || [];
            if (dayWorkouts.length === 0) return null;

            return (
              <Card key={day.value}>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{day.label}</h3>
                <div className="space-y-3">
                  {dayWorkouts.map((workout) => (
                    <div
                      key={workout.id}
                      className="flex items-start justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{workout.exercise_name}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {workout.muscle_group} • {workout.sets}x{workout.reps} • {workout.rest_seconds}s descanso
                        </p>
                        {workout.notes && (
                          <p className="text-sm text-gray-500 mt-2">{workout.notes}</p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <button
                          onClick={() => handleOpenModal(workout)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(workout.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        title={editingWorkout ? 'Editar Exercício' : 'Adicionar Exercício'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editingWorkout && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-900">Usar exercício salvo?</p>
                  <p className="text-xs text-blue-700 mt-1">
                    Escolha da biblioteca ou crie um novo
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setLibraryModalOpen(true)}
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Biblioteca
                </Button>
              </div>
            </div>
          )}

          <Select
            label="Dia da Semana"
            value={formData.day_of_week}
            onChange={(e) => setFormData({ ...formData, day_of_week: e.target.value })}
            options={DAYS_OF_WEEK}
          />

          <Input
            label="Nome do Exercício"
            value={formData.exercise_name}
            onChange={(e) => setFormData({ ...formData, exercise_name: e.target.value })}
            required
          />

          <Input
            label="Grupo Muscular"
            placeholder="Ex: Peito, Costas, Pernas..."
            value={formData.muscle_group}
            onChange={(e) => setFormData({ ...formData, muscle_group: e.target.value })}
            required
          />

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Séries"
              type="number"
              value={formData.sets}
              onChange={(e) => setFormData({ ...formData, sets: e.target.value })}
              required
            />

            <Input
              label="Repetições"
              placeholder="Ex: 10 ou 8-12"
              value={formData.reps}
              onChange={(e) => setFormData({ ...formData, reps: e.target.value })}
              required
            />

            <Input
              label="Descanso (s)"
              type="number"
              value={formData.rest_seconds}
              onChange={(e) => setFormData({ ...formData, rest_seconds: e.target.value })}
              required
            />
          </div>

          <Textarea
            label="Observações"
            rows={3}
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />

          <div className="flex space-x-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingWorkout ? 'Salvar Alterações' : 'Adicionar Exercício'}
            </Button>
            <Button type="button" variant="secondary" onClick={handleCloseModal}>
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>

      <ExerciseLibraryModal
        isOpen={libraryModalOpen}
        onClose={() => setLibraryModalOpen(false)}
        onSelectExercise={handleSelectFromLibrary}
      />
    </div>
  );
}
