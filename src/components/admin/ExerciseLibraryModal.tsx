import { useEffect, useState } from 'react';
import { supabase, ExerciseLibrary } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { BookOpen, Plus, Trash2, Check } from 'lucide-react';

interface ExerciseLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectExercise: (exercise: ExerciseLibrary) => void;
}

export function ExerciseLibraryModal({ isOpen, onClose, onSelectExercise }: ExerciseLibraryModalProps) {
  const { user } = useAuth();
  const [exercises, setExercises] = useState<ExerciseLibrary[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    exercise_name: '',
    muscle_group: '',
    default_sets: '3',
    default_reps: '10',
    default_rest_seconds: '60',
    notes: ''
  });

  useEffect(() => {
    if (isOpen) {
      loadExercises();
    }
  }, [isOpen]);

  const loadExercises = async () => {
    try {
      const { data, error } = await supabase
        .from('exercise_library')
        .select('*')
        .eq('admin_id', user?.id)
        .order('exercise_name');

      if (error) throw error;
      setExercises(data || []);
    } catch (error) {
      console.error('Error loading exercises:', error);
    }
  };

  const handleAddExercise = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { error } = await supabase
        .from('exercise_library')
        .insert([{
          admin_id: user?.id,
          exercise_name: formData.exercise_name,
          muscle_group: formData.muscle_group,
          default_sets: parseInt(formData.default_sets),
          default_reps: formData.default_reps,
          default_rest_seconds: parseInt(formData.default_rest_seconds),
          notes: formData.notes
        }]);

      if (error) throw error;

      setFormData({
        exercise_name: '',
        muscle_group: '',
        default_sets: '3',
        default_reps: '10',
        default_rest_seconds: '60',
        notes: ''
      });
      setShowAddForm(false);
      loadExercises();
    } catch (error) {
      console.error('Error adding exercise:', error);
      alert('Erro ao adicionar exercício');
    }
  };

  const handleDeleteExercise = async (id: string) => {
    if (!confirm('Deseja remover este exercício da biblioteca?')) return;

    try {
      const { error } = await supabase
        .from('exercise_library')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadExercises();
    } catch (error) {
      console.error('Error deleting exercise:', error);
      alert('Erro ao excluir exercício');
    }
  };

  const handleSelectExercise = (exercise: ExerciseLibrary) => {
    onSelectExercise(exercise);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Biblioteca de Exercícios">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {exercises.length} exercício{exercises.length !== 1 ? 's' : ''} salvos
          </p>
          <Button
            variant="secondary"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Novo Exercício
          </Button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddExercise} className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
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
                value={formData.default_sets}
                onChange={(e) => setFormData({ ...formData, default_sets: e.target.value })}
                required
              />

              <Input
                label="Repetições"
                placeholder="10"
                value={formData.default_reps}
                onChange={(e) => setFormData({ ...formData, default_reps: e.target.value })}
                required
              />

              <Input
                label="Descanso (s)"
                type="number"
                value={formData.default_rest_seconds}
                onChange={(e) => setFormData({ ...formData, default_rest_seconds: e.target.value })}
                required
              />
            </div>

            <Textarea
              label="Observações (opcional)"
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />

            <div className="flex space-x-2">
              <Button type="submit" className="flex-1">
                Salvar na Biblioteca
              </Button>
              <Button type="button" variant="secondary" onClick={() => setShowAddForm(false)}>
                Cancelar
              </Button>
            </div>
          </form>
        )}

        <div className="max-h-96 overflow-y-auto space-y-2">
          {exercises.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 text-sm">Nenhum exercício salvo ainda</p>
              <p className="text-gray-500 text-xs mt-1">
                Adicione exercícios para reutilizar em treinos
              </p>
            </div>
          ) : (
            exercises.map((exercise) => (
              <div
                key={exercise.id}
                className="flex items-start justify-between p-3 bg-white border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
              >
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{exercise.exercise_name}</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    {exercise.muscle_group} • {exercise.default_sets}x{exercise.default_reps} • {exercise.default_rest_seconds}s
                  </p>
                  {exercise.notes && (
                    <p className="text-xs text-gray-500 mt-1">{exercise.notes}</p>
                  )}
                </div>
                <div className="flex items-center space-x-2 ml-3">
                  <button
                    onClick={() => handleSelectExercise(exercise)}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    title="Usar este exercício"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteExercise(exercise.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Remover da biblioteca"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}
