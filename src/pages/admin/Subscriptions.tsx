import { useEffect, useState } from 'react';
import { supabase, Student, Subscription } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Plus, Edit2, Trash2, CreditCard } from 'lucide-react';

type SubscriptionWithStudent = Subscription & { students: Student };

const RECURRENCE_OPTIONS = [
  { value: 'monthly', label: 'Mensal' },
  { value: 'quarterly', label: 'Trimestral' },
  { value: 'annual', label: 'Anual' }
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Ativa' },
  { value: 'expired', label: 'Expirada' },
  { value: 'cancelled', label: 'Cancelada' }
];

export function Subscriptions() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionWithStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
  const [formData, setFormData] = useState({
    student_id: '',
    amount: '',
    start_date: '',
    due_date: '',
    recurrence: 'monthly',
    status: 'active'
  });

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [studentsRes, subscriptionsRes] = await Promise.all([
        supabase
          .from('students')
          .select('*')
          .eq('admin_id', user?.id)
          .eq('is_active', true)
          .order('full_name'),
        supabase
          .from('subscriptions')
          .select('*, students(*)')
          .eq('admin_id', user?.id)
          .order('due_date', { ascending: true })
      ]);

      if (studentsRes.error) throw studentsRes.error;
      if (subscriptionsRes.error) throw subscriptionsRes.error;

      setStudents(studentsRes.data || []);
      setSubscriptions(subscriptionsRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (subscription?: Subscription) => {
    if (subscription) {
      setEditingSubscription(subscription);
      setFormData({
        student_id: subscription.student_id,
        amount: subscription.amount.toString(),
        start_date: subscription.start_date,
        due_date: subscription.due_date,
        recurrence: subscription.recurrence,
        status: subscription.status
      });
    } else {
      setEditingSubscription(null);
      const today = new Date().toISOString().split('T')[0];
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      const dueDate = nextMonth.toISOString().split('T')[0];

      setFormData({
        student_id: students.length > 0 ? students[0].id : '',
        amount: '',
        start_date: today,
        due_date: dueDate,
        recurrence: 'monthly',
        status: 'active'
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingSubscription(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const subscriptionData = {
        student_id: formData.student_id,
        admin_id: user?.id,
        amount: parseFloat(formData.amount),
        start_date: formData.start_date,
        due_date: formData.due_date,
        recurrence: formData.recurrence,
        status: formData.status
      };

      if (editingSubscription) {
        const { error } = await supabase
          .from('subscriptions')
          .update(subscriptionData)
          .eq('id', editingSubscription.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('subscriptions')
          .insert([subscriptionData]);

        if (error) throw error;
      }

      handleCloseModal();
      loadData();
    } catch (error) {
      console.error('Error saving subscription:', error);
      alert('Erro ao salvar assinatura');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta assinatura?')) return;

    try {
      const { error } = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error deleting subscription:', error);
      alert('Erro ao excluir assinatura');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      active: 'bg-green-100 text-green-700',
      expired: 'bg-red-100 text-red-700',
      cancelled: 'bg-gray-100 text-gray-700'
    };
    const labels = {
      active: 'Ativa',
      expired: 'Expirada',
      cancelled: 'Cancelada'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badges[status as keyof typeof badges]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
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
          <h1 className="text-3xl font-bold text-gray-900">Assinaturas</h1>
          <p className="text-gray-600 mt-1">Gerencie as assinaturas dos alunos</p>
        </div>
        <Button onClick={() => handleOpenModal()} disabled={students.length === 0}>
          <Plus className="w-5 h-5 mr-2" />
          Adicionar Assinatura
        </Button>
      </div>

      {students.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum aluno cadastrado
            </h3>
            <p className="text-gray-600">
              Cadastre alunos primeiro para gerenciar assinaturas
            </p>
          </div>
        </Card>
      ) : subscriptions.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhuma assinatura cadastrada
            </h3>
            <p className="text-gray-600 mb-4">
              Comece adicionando assinaturas para seus alunos
            </p>
            <Button onClick={() => handleOpenModal()}>
              <Plus className="w-5 h-5 mr-2" />
              Adicionar Primeira Assinatura
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {subscriptions.map((subscription) => {
            const daysLeft = getDaysUntilDue(subscription.due_date);
            const isUrgent = daysLeft <= 3 && subscription.status === 'active';

            return (
              <Card
                key={subscription.id}
                className={isUrgent ? 'border-2 border-orange-500' : ''}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">
                      {subscription.students.full_name}
                    </h3>
                    <p className="text-sm text-gray-600">{subscription.students.email}</p>
                  </div>
                  {getStatusBadge(subscription.status)}
                </div>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Valor:</span>
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(subscription.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Recorrência:</span>
                    <span className="text-gray-900">
                      {RECURRENCE_OPTIONS.find(r => r.value === subscription.recurrence)?.label}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Início:</span>
                    <span className="text-gray-900">{formatDate(subscription.start_date)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Vencimento:</span>
                    <span className="text-gray-900">{formatDate(subscription.due_date)}</span>
                  </div>
                </div>

                {subscription.status === 'active' && (
                  <div className={`p-3 rounded-lg mb-4 ${
                    isUrgent ? 'bg-red-50 border border-red-200' : 'bg-blue-50 border border-blue-200'
                  }`}>
                    <p className={`text-sm font-medium ${
                      isUrgent ? 'text-red-700' : 'text-blue-700'
                    }`}>
                      {daysLeft > 0
                        ? `Vence em ${daysLeft} ${daysLeft === 1 ? 'dia' : 'dias'}`
                        : daysLeft === 0
                        ? 'Vence hoje'
                        : `Venceu há ${Math.abs(daysLeft)} ${Math.abs(daysLeft) === 1 ? 'dia' : 'dias'}`
                      }
                    </p>
                  </div>
                )}

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleOpenModal(subscription)}
                    className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Editar</span>
                  </button>
                  <button
                    onClick={() => handleDelete(subscription.id)}
                    className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Excluir</span>
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        title={editingSubscription ? 'Editar Assinatura' : 'Adicionar Assinatura'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Aluno"
            value={formData.student_id}
            onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
            options={[
              { value: '', label: 'Selecione um aluno' },
              ...students.map(s => ({ value: s.id, label: s.full_name }))
            ]}
            required
          />

          <Input
            label="Valor (R$)"
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            required
          />

          <Select
            label="Recorrência"
            value={formData.recurrence}
            onChange={(e) => setFormData({ ...formData, recurrence: e.target.value })}
            options={RECURRENCE_OPTIONS}
          />

          <Input
            label="Data de Início"
            type="date"
            value={formData.start_date}
            onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
            required
          />

          <Input
            label="Data de Vencimento"
            type="date"
            value={formData.due_date}
            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
            required
          />

          <Select
            label="Status"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            options={STATUS_OPTIONS}
          />

          <div className="flex space-x-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingSubscription ? 'Salvar Alterações' : 'Adicionar Assinatura'}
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
