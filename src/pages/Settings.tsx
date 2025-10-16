import { useState, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Settings as SettingsIcon, Mail, Lock, Save, AlertCircle, User } from 'lucide-react';

export function Settings() {
  const { user, profile } = useAuth();
  const [nameForm, setNameForm] = useState({
    newName: profile?.full_name || ''
  });
  const [emailForm, setEmailForm] = useState({
    newEmail: '',
    password: ''
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [nameSuccess, setNameSuccess] = useState('');
  const [emailSuccess, setEmailSuccess] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const handleNameUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setNameError('');
    setNameSuccess('');
    setLoading(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: nameForm.newName })
        .eq('id', user?.id);

      if (error) throw error;

      if (profile?.role === 'student') {
        await supabase
          .from('students')
          .update({ full_name: nameForm.newName })
          .eq('user_id', user?.id);
      }

      setNameSuccess('Nome atualizado com sucesso!');
    } catch (error: any) {
      setNameError(error.message || 'Erro ao atualizar nome');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setEmailError('');
    setEmailSuccess('');
    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        email: emailForm.newEmail
      });

      if (error) throw error;

      await supabase
        .from('profiles')
        .update({ email: emailForm.newEmail })
        .eq('id', user?.id);

      setEmailSuccess('Email atualizado com sucesso!');
      setEmailForm({ newEmail: '', password: '' });
    } catch (error: any) {
      setEmailError(error.message || 'Erro ao atualizar email');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('As senhas não coincidem');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user?.email || '',
        password: passwordForm.currentPassword
      });

      if (signInError) {
        setPasswordError('Senha atual incorreta');
        setLoading(false);
        return;
      }

      const { error } = await supabase.auth.updateUser({
        password: passwordForm.newPassword
      });

      if (error) throw error;

      setPasswordSuccess('Senha atualizada com sucesso!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      setPasswordError(error.message || 'Erro ao atualizar senha');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-600 mt-1">Gerencie suas informações de conta</p>
      </div>

      <Card>
        <div className="flex items-center space-x-2 mb-6">
          <User className="w-5 h-5 text-[#4A5D4F]" />
          <h2 className="text-xl font-bold text-gray-900">Alterar Nome</h2>
        </div>

        <form onSubmit={handleNameUpdate} className="space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Nome atual</p>
            <p className="font-medium text-gray-900">{profile?.full_name}</p>
          </div>

          <Input
            label="Novo Nome"
            value={nameForm.newName}
            onChange={(e) => setNameForm({ newName: e.target.value })}
            required
          />

          {nameError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{nameError}</span>
            </div>
          )}

          {nameSuccess && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              {nameSuccess}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'Atualizando...' : 'Atualizar Nome'}
          </Button>
        </form>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center space-x-2 mb-6">
            <Mail className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">Alterar Email</h2>
          </div>

          <form onSubmit={handleEmailUpdate} className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Email atual</p>
              <p className="font-medium text-gray-900">{user?.email}</p>
            </div>

            <Input
              label="Novo Email"
              type="email"
              placeholder="novo@email.com"
              value={emailForm.newEmail}
              onChange={(e) => setEmailForm({ ...emailForm, newEmail: e.target.value })}
              required
            />

            {emailError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-start space-x-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{emailError}</span>
              </div>
            )}

            {emailSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                {emailSuccess}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              <Save className="w-4 h-4 mr-2" />
              {loading ? 'Atualizando...' : 'Atualizar Email'}
            </Button>
          </form>
        </Card>

        <Card>
          <div className="flex items-center space-x-2 mb-6">
            <Lock className="w-5 h-5 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">Alterar Senha</h2>
          </div>

          {profile?.role === 'student' && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Senha padrão:</strong> alunos123
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Recomendamos alterar para uma senha pessoal
              </p>
            </div>
          )}

          <form onSubmit={handlePasswordUpdate} className="space-y-4">
            <Input
              label="Senha Atual"
              type="password"
              placeholder="••••••••"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              required
            />

            <Input
              label="Nova Senha"
              type="password"
              placeholder="••••••••"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              required
            />

            <Input
              label="Confirmar Nova Senha"
              type="password"
              placeholder="••••••••"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              required
            />

            {passwordError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-start space-x-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                {passwordSuccess}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              <Save className="w-4 h-4 mr-2" />
              {loading ? 'Atualizando...' : 'Atualizar Senha'}
            </Button>
          </form>
        </Card>
      </div>

      <Card>
        <div className="flex items-center space-x-2 mb-4">
          <SettingsIcon className="w-5 h-5 text-gray-600" />
          <h2 className="text-xl font-bold text-gray-900">Informações da Conta</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Email</p>
            <p className="font-medium text-gray-900">{user?.email}</p>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Tipo de conta</p>
            <p className="font-medium text-gray-900">
              {profile?.role === 'admin' ? 'Administrador' : 'Aluno'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
