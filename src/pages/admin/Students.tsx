import { useEffect, useState } from 'react';
import { supabase, Student } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Plus, Edit2, Trash2, UserPlus } from 'lucide-react';

export function Students() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    age: '',
    goal: '',
    general_notes: ''
  });

  useEffect(() => {
    if (user) {
      loadStudents();
    }
  }, [user]);

  const loadStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('admin_id', user?.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      setFormData({
        full_name: student.full_name,
        email: student.email,
        age: student.age?.toString() || '',
        goal: student.goal,
        general_notes: student.general_notes
      });
    } else {
      setEditingStudent(null);
      setFormData({
        full_name: '',
        email: '',
        age: '',
        goal: '',
        general_notes: ''
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingStudent(null);
    setFormData({
      full_name: '',
      email: '',
      age: '',
      goal: '',
      general_notes: ''
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingStudent) {
        const studentData = {
          full_name: formData.full_name,
          email: formData.email,
          age: formData.age ? parseInt(formData.age) : null,
          goal: formData.goal,
          general_notes: formData.general_notes
        };

        const { error } = await supabase
          .from('students')
          .update(studentData)
          .eq('id', editingStudent.id);

        if (error) throw error;

        if (editingStudent.user_id) {
          await supabase
            .from('profiles')
            .update({ email: formData.email, full_name: formData.full_name })
            .eq('id', editingStudent.user_id);
        }
      } else {
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
          throw new Error('Sessão não encontrada. Por favor, faça login novamente.');
        }

        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const apiUrl = `${supabaseUrl}/functions/v1/create-student-user`;

        console.log('Calling edge function:', apiUrl);

        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: formData.email,
            full_name: formData.full_name,
            age: formData.age ? parseInt(formData.age) : null,
            goal: formData.goal,
            general_notes: formData.general_notes
          })
        });

        let result;
        try {
          result = await response.json();
        } catch (parseError) {
          console.error('Error parsing response:', parseError);
          throw new Error('Erro ao processar resposta do servidor');
        }

        console.log('Edge function response:', result);

        if (!response.ok) {
          console.error('Edge function error:', result);
          throw new Error(result.error || 'Erro ao criar aluno no servidor');
        }

        if (!result.success) {
          throw new Error('Falha ao criar aluno');
        }
      }

      handleCloseModal();
      loadStudents();
    } catch (error: any) {
      console.error('Error saving student:', error);
      alert(error.message || 'Erro ao salvar aluno');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este aluno?')) return;

    try {
      const { error } = await supabase
        .from('students')
        .update({ is_active: false })
        .eq('id', id);

      if (error) throw error;
      loadStudents();
    } catch (error) {
      console.error('Error deleting student:', error);
      alert('Erro ao excluir aluno');
    }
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Alunos</h1>
          <p className="text-gray-600 mt-1">Gerencie seus alunos</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-5 h-5 mr-2" />
          Adicionar Aluno
        </Button>
      </div>

      {students.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <UserPlus className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum aluno cadastrado
            </h3>
            <p className="text-gray-600 mb-4">
              Comece adicionando seu primeiro aluno
            </p>
            <Button onClick={() => handleOpenModal()}>
              <Plus className="w-5 h-5 mr-2" />
              Adicionar Primeiro Aluno
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Nome</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Objetivo</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Ações</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{student.full_name}</td>
                  <td className="py-3 px-4 text-gray-600">{student.email}</td>
                  <td className="py-3 px-4 text-gray-600">{student.goal || '-'}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleOpenModal(student)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(student.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        title={editingStudent ? 'Editar Aluno' : 'Adicionar Aluno'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome Completo"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            required
          />

          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />

          <Input
            label="Idade (opcional)"
            type="number"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
          />

          <Input
            label="Objetivo"
            placeholder="Ex: Emagrecimento, Hipertrofia..."
            value={formData.goal}
            onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
          />

          <Textarea
            label="Observações Gerais"
            rows={4}
            value={formData.general_notes}
            onChange={(e) => setFormData({ ...formData, general_notes: e.target.value })}
          />

          <div className="flex space-x-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingStudent ? 'Salvar Alterações' : 'Adicionar Aluno'}
            </Button>
            <Button type="button" variant="secondary" onClick={handleCloseModal}>
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
