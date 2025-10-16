import { Activity, Users, TrendingUp, Smartphone, Calendar, BarChart3, CheckCircle2, Zap, Shield, Clock } from 'lucide-react';
import { Button } from '../components/ui/Button';

const KIWIFY_CHECKOUT_LINKS = {
  monthly: 'https://pay.kiwify.com.br/71DiGs2',
  semiannual: 'https://pay.kiwify.com.br/vRfi005',
  annual: 'https://pay.kiwify.com.br/MkOUi2A',
};

export function LandingPage() {
  const handleCheckout = (plan: keyof typeof KIWIFY_CHECKOUT_LINKS) => {
    const url = KIWIFY_CHECKOUT_LINKS[plan];
    console.log('=== CHECKOUT DEBUG ===');
    console.log('Plan:', plan);
    console.log('URL:', url);
    console.log('Button clicked!');

    if (!url) {
      console.error('No URL found for plan:', plan);
      alert('Erro: Link de checkout não encontrado');
      return;
    }

    console.log('Attempting redirect...');
    window.location.href = url;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <nav className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <img src="/GYMpulse (2).png" alt="GymPulse" className="h-10" />
            </div>
            <div className="flex items-center space-x-4">
              <a href="#features" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
                Funcionalidades
              </a>
              <a href="#pricing" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
                Planos
              </a>
              <Button
                onClick={() => window.location.href = '/login'}
                variant="outline"
                className="border-teal-600 text-teal-600 hover:bg-teal-50"
              >
                Entrar
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden py-20 sm:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 via-transparent to-blue-500/10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center space-x-2 bg-teal-100 text-teal-800 px-4 py-2 rounded-full mb-8">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-semibold">Sistema completo para personal trainers</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 mb-6 leading-tight">
              Gestão, performance e progresso — tudo sob controle com o{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-blue-600">
                GymPulse
              </span>
            </h1>

            <p className="text-xl sm:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              Cadastre alunos, monte treinos personalizados e acompanhe o progresso diário — sem complicação, direto do seu celular.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white px-8 py-4 text-lg font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all"
              >
                Começar Agora
              </Button>
              <Button
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                variant="outline"
                className="border-2 border-gray-300 hover:border-teal-600 hover:text-teal-600 px-8 py-4 text-lg font-semibold"
              >
                Ver Funcionalidades
              </Button>
            </div>

            <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-teal-600 mb-1">100%</div>
                <div className="text-sm text-gray-600">Mobile</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-teal-600 mb-1">Cloud</div>
                <div className="text-sm text-gray-600">Seguro</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-teal-600 mb-1">24/7</div>
                <div className="text-sm text-gray-600">Acesso</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Tudo que você precisa em um só lugar
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Funcionalidades pensadas para facilitar sua rotina e potencializar os resultados dos seus alunos
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-teal-50 to-white p-8 rounded-2xl border border-teal-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-teal-600 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Gestão de Alunos</h3>
              <p className="text-gray-600 leading-relaxed">
                Cadastre e organize todos os seus alunos com informações completas, objetivos e histórico de evolução.
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-white p-8 rounded-2xl border border-blue-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-4">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Treinos Personalizados</h3>
              <p className="text-gray-600 leading-relaxed">
                Monte fichas de treino completas por dia da semana, com exercícios, séries, repetições e descanso.
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-white p-8 rounded-2xl border border-purple-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Acompanhamento de Peso</h3>
              <p className="text-gray-600 leading-relaxed">
                Registre e visualize a evolução do peso corporal dos alunos com gráficos intuitivos e histórico completo.
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-white p-8 rounded-2xl border border-green-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Controle de Frequência</h3>
              <p className="text-gray-600 leading-relaxed">
                Acompanhe quais treinos foram realizados, a frequência semanal e o comprometimento de cada aluno.
              </p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-white p-8 rounded-2xl border border-orange-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center mb-4">
                <Smartphone className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">100% Mobile</h3>
              <p className="text-gray-600 leading-relaxed">
                Acesse de qualquer lugar, a qualquer hora. Interface otimizada para celular e tablet.
              </p>
            </div>

            <div className="bg-gradient-to-br from-pink-50 to-white p-8 rounded-2xl border border-pink-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-pink-600 rounded-xl flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Segurança Total</h3>
              <p className="text-gray-600 leading-relaxed">
                Seus dados e dos seus alunos protegidos com criptografia e backup automático na nuvem.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-teal-600 to-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Para quem é o GymPulse?
            </h2>
            <p className="text-xl text-teal-100 max-w-2xl mx-auto">
              Desenvolvido especialmente para profissionais que querem mais eficiência e resultados
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20">
              <div className="text-4xl mb-4">💪</div>
              <h3 className="text-2xl font-bold text-white mb-3">Personal Trainers</h3>
              <p className="text-teal-100 leading-relaxed">
                Organize todos os seus alunos, crie treinos personalizados e acompanhe resultados de forma profissional.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20">
              <div className="text-4xl mb-4">🏋️</div>
              <h3 className="text-2xl font-bold text-white mb-3">Academias Pequenas</h3>
              <p className="text-teal-100 leading-relaxed">
                Gerencie os alunos da sua academia, controle mensalidades e ofereça treinos diferenciados.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-2xl font-bold text-white mb-3">Profissionais Mobile</h3>
              <p className="text-teal-100 leading-relaxed">
                Atende em domicílio ou parques? Tenha tudo na palma da mão, sem papelada ou planilhas complicadas.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Escolha o melhor plano para você
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Sem taxas ocultas. Cancele quando quiser. Acesso completo a todas as funcionalidades.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="bg-white border-2 border-gray-200 rounded-2xl p-8 hover:shadow-2xl transition-all hover:scale-105">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Mensal</h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-5xl font-extrabold text-gray-900">R$49</span>
                  <span className="text-gray-600 ml-2">,90/mês</span>
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-gray-600">Alunos ilimitados</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-gray-600">Treinos personalizados</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-gray-600">Acompanhamento completo</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-gray-600">Biblioteca de exercícios</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-gray-600">Suporte por email</span>
                </li>
              </ul>

              <Button
                onClick={() => handleCheckout('monthly')}
                variant="outline"
                className="w-full border-2 border-teal-600 text-teal-600 hover:bg-teal-50 font-semibold py-3"
              >
                Assinar Plano Mensal
              </Button>
            </div>

            <div className="bg-gradient-to-br from-teal-600 to-blue-600 rounded-2xl p-8 relative transform scale-105 shadow-2xl">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-bold">
                  MAIS POPULAR
                </span>
              </div>

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-white mb-2">Semestral</h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-5xl font-extrabold text-white">R$239</span>
                  <span className="text-teal-100 ml-2">/6 meses</span>
                </div>
                <div className="mt-2 text-teal-100 text-sm">
                  Economia de R$60,40 (20% OFF)
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-white mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-white">Alunos ilimitados</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-white mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-white">Treinos personalizados</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-white mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-white">Acompanhamento completo</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-white mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-white">Biblioteca de exercícios</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-white mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-white font-bold">Suporte via WhatsApp</span>
                </li>
              </ul>

              <Button
                onClick={() => handleCheckout('semiannual')}
                className="w-full bg-white text-teal-600 hover:bg-gray-100 font-semibold py-3 shadow-lg"
              >
                Assinar Plano Semestral
              </Button>
            </div>

            <div className="bg-white border-2 border-gray-200 rounded-2xl p-8 hover:shadow-2xl transition-all hover:scale-105">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Anual</h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-5xl font-extrabold text-gray-900">R$359</span>
                  <span className="text-gray-600 ml-2">/ano</span>
                </div>
                <div className="mt-2 text-teal-600 text-sm font-semibold">
                  Economia de R$239,80 (40% OFF)
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-gray-600">Alunos ilimitados</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-gray-600">Treinos personalizados</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-gray-600">Acompanhamento completo</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-gray-600">Biblioteca de exercícios</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5 mr-3 flex-shrink-0" />
                  <span className="text-gray-600 font-bold">Suporte via WhatsApp</span>
                </li>
              </ul>

              <Button
                onClick={() => handleCheckout('annual')}
                variant="outline"
                className="w-full border-2 border-teal-600 text-teal-600 hover:bg-teal-50 font-semibold py-3"
              >
                Assinar Plano Anual
              </Button>
            </div>
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-600 mb-4">
              Todos os planos incluem garantia de 7 dias. Não gostou? Devolvemos seu dinheiro.
            </p>
            <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center">
                <Shield className="w-4 h-4 mr-2" />
                Pagamento seguro
              </div>
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-2" />
                Cancele quando quiser
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-300 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <img src="/GYMpulse (2).png" alt="GymPulse" className="h-10" />
              </div>
              <p className="text-gray-400 leading-relaxed">
                A plataforma completa para personal trainers que querem levar sua gestão e os resultados dos alunos para o próximo nível.
              </p>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Produto</h4>
              <ul className="space-y-3">
                <li>
                  <a href="#features" className="hover:text-teal-500 transition-colors">
                    Funcionalidades
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-teal-500 transition-colors">
                    Preços
                  </a>
                </li>
                <li>
                  <a href="/login" className="hover:text-teal-500 transition-colors">
                    Entrar
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Suporte</h4>
              <ul className="space-y-3">
                <li>
                  <a href="mailto:suporte@gympulse.com.br" className="hover:text-teal-500 transition-colors">
                    suporte@gympulse.com.br
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-teal-500 transition-colors">
                    Central de Ajuda
                  </a>
                </li>
                <li>
                  <a href="https://wa.me/5566997151709?text=Ol%C3%A1%2C%20gostaria%20de%20falar%20com%20o%20suporte%20da%20GymPulse..." target="_blank" rel="noopener noreferrer" className="hover:text-teal-500 transition-colors">
                    WhatsApp
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Legal</h4>
              <ul className="space-y-3">
                <li>
                  <a href="#" className="hover:text-teal-500 transition-colors">
                    Termos de Uso
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-teal-500 transition-colors">
                    Política de Privacidade
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-teal-500 transition-colors">
                    LGPD
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-gray-400 text-sm mb-4 md:mb-0">
                © 2025 GymPulse. Todos os direitos reservados.
              </p>
              <div className="flex space-x-6">
                <a href="#" className="text-gray-400 hover:text-teal-500 transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a href="https://www.instagram.com/gympulse.app/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-teal-500 transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-teal-500 transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
