# 🏋️ FitManage - Configuração Completa

## ✅ Status da Integração

- ✅ **Banco de Dados Supabase**: Totalmente configurado e conectado ao projeto **geyewuecsyfzosypdyfk**
- ✅ **7 Tabelas Criadas**: profiles, students, workouts, workout_completions, subscriptions, weight_logs, daily_notes
- ✅ **RLS (Segurança)**: Ativo em todas as tabelas com políticas restritivas
- ✅ **Autenticação**: Sistema completo implementado com Supabase Auth
- ⚠️ **Usuários de Teste**: Precisam ser criados manualmente (veja abaixo)

---

## 🚀 Como Criar os Usuários de Teste (3 Passos Simples)

### **Passo 1: Criar os usuários no Supabase Auth**

1. Acesse: https://supabase.com/dashboard/project/geyewuecsyfzosypdyfk/auth/users
2. Clique em **"Add user"** → **"Create new user"**

**Criar Usuário Admin:**
- Email: `admin@fitmanage.com`
- Password: `admin`
- ✅ Marque: **"Auto Confirm User"**
- Clique em **"Create user"**

**Criar Usuário Aluno:**
- Email: `aluno@fitmanage.com`
- Password: `aluno`
- ✅ Marque: **"Auto Confirm User"**
- Clique em **"Create user"**

### **Passo 2: Copiar os IDs dos usuários**

Após criar os 2 usuários, você verá uma lista. Copie os **User UID** de cada um:
- `admin@fitmanage.com` → Copie o ID (algo como: `abc123...`)
- `aluno@fitmanage.com` → Copie o ID (algo como: `def456...`)

### **Passo 3: Executar o SQL de configuração**

1. Acesse: https://supabase.com/dashboard/project/geyewuecsyfzosypdyfk/sql/new
2. Abra o arquivo `create-users.sql` deste projeto
3. **Substitua os IDs** nas linhas 10 e 11:
   ```sql
   v_admin_id uuid := 'COLE_AQUI_O_ID_DO_ADMIN';
   v_student_id uuid := 'COLE_AQUI_O_ID_DO_ALUNO';
   ```
4. Clique em **"Run"** para executar

**OU copie e cole o conteúdo do arquivo `create-users.sql` diretamente no SQL Editor**

---

## 🎯 Pronto! Agora você pode fazer login

**Admin:**
- Email: `admin@fitmanage.com`
- Senha: `admin`
- Acesso: Dashboard completo com gerenciamento de alunos, treinos e assinaturas

**Aluno:**
- Email: `aluno@fitmanage.com`
- Senha: `aluno`
- Acesso: Treinos diários, registro de peso e observações

---

## 📋 Dados de Exemplo que Serão Criados

Ao executar o SQL do arquivo `create-users.sql`, o sistema criará automaticamente:
- ✅ 1 aluno (João Silva) vinculado ao admin
- ✅ 18 exercícios distribuídos pela semana (Segunda a Sexta)
- ✅ 1 assinatura ativa que vence em 5 dias (vai aparecer no alerta do dashboard)
- ✅ 5 registros de peso mostrando evolução de 30 dias

---

## 🎨 Funcionalidades Implementadas

### Painel Admin
- 📊 **Dashboard**: Métricas em tempo real (alunos ativos, treinos, vencimentos)
- 👥 **Alunos**: CRUD completo com tabela organizada
- 💪 **Treinos**: Organização por dia da semana com detalhes (séries, reps, descanso)
- 💳 **Assinaturas**: Controle financeiro com alertas automáticos de vencimento
- 📈 **Progresso**: Acompanhamento detalhado (peso, observações, taxa de conclusão)

### Painel do Aluno
- 🏋️ **Treino Diário**: Lista de exercícios do dia com checkbox de conclusão
- ⚖️ **Controle de Peso**: Registro e histórico de pesagens
- 📝 **Observações**: Notas diárias sobre os treinos
- 📅 **Visão Semanal**: Todos os treinos organizados por dia da semana
- 💪 **Contador de Progresso**: Visualização de exercícios concluídos

---

## 🛠 Tecnologias Utilizadas

- **Frontend**: React 18 + TypeScript + Vite
- **Estilo**: Tailwind CSS (design clean e moderno)
- **Backend**: Supabase PostgreSQL
- **Autenticação**: Supabase Auth com RLS
- **Ícones**: Lucide React
- **Cores**: Verde militar (#4A5D4F), preto, branco e cinza

---

## 📱 Design Responsivo

O sistema foi desenvolvido com mobile-first e funciona perfeitamente em:
- 📱 Smartphones (menu hamburguer)
- 📱 Tablets
- 💻 Desktop (sidebar fixa)

---

## 🔒 Segurança (RLS Configurado)

- ✅ RLS ativo em todas as 7 tabelas
- ✅ Admins só acessam seus próprios alunos
- ✅ Alunos só acessam seus próprios dados
- ✅ Senhas criptografadas no Supabase Auth
- ✅ Políticas restritivas: SELECT, INSERT, UPDATE, DELETE separadas

**Exemplo de Política:**
```sql
-- Alunos só podem ver seus próprios treinos
CREATE POLICY "Users can view workouts"
  ON workouts FOR SELECT
  TO authenticated
  USING (
    admin_id = auth.uid() OR
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );
```

---

## 🚦 Testando o Sistema

Após criar os usuários, teste as seguintes funcionalidades:

**Como Admin:**
1. Faça login com `admin@fitmanage.com`
2. Veja o dashboard com alertas de vencimento (assinatura do João vence em 5 dias)
3. Navegue pelos alunos cadastrados
4. Veja os treinos já criados para o João Silva
5. Crie novos alunos, treinos e assinaturas
6. Acompanhe o progresso do aluno (peso, observações)

**Como Aluno:**
1. Faça login com `aluno@fitmanage.com`
2. Veja seus treinos do dia (baseado no dia da semana atual)
3. Marque exercícios como concluídos
4. Veja o contador de progresso (X de Y exercícios concluídos)
5. Registre seu peso
6. Adicione observações sobre o treino
7. Veja todos os treinos da semana

---

## 💡 Dicas e Recursos

### Alertas Automáticos
- Assinaturas que vencem em até 7 dias aparecem no dashboard
- Assinaturas urgentes (3 dias ou menos) são destacadas em vermelho
- Contador de alertas no card do dashboard

### Funcionalidades Especiais
- O aluno só vê treinos do dia atual e da semana completa
- O admin pode visualizar mas NÃO pode editar peso e observações do aluno
- Treinos são organizados automaticamente por ordem de criação
- Sistema calcula percentual de conclusão de treinos
- Histórico de peso mostra evolução (ganho/perda)

### Cores e Status
- Verde: Exercícios concluídos
- Laranja: Alertas de vencimento
- Vermelho: Vencimentos urgentes
- Cinza: Exercícios pendentes

---

## 🔧 Arquivos Importantes

- `.env` - Variáveis de ambiente do Supabase (já configurado)
- `create-users.sql` - Script para criar usuários e dados de exemplo
- `supabase/migrations/` - Migrations do banco de dados
- `src/lib/supabase.ts` - Cliente Supabase e tipos TypeScript
- `src/contexts/AuthContext.tsx` - Gerenciamento de autenticação

---

## 📞 Solução de Problemas

**Não consigo fazer login:**
- Verifique se marcou "Auto Confirm User" ao criar os usuários
- Confirme que executou o SQL para criar os perfis
- Verifique se os IDs foram substituídos corretamente no SQL

**Tabelas não aparecem:**
- Verifique se as migrations foram executadas
- Acesse o SQL Editor e execute `SELECT * FROM profiles;` para testar

**Erro de permissão:**
- Verifique se o RLS está ativo
- Confirme que os perfis foram criados com os roles corretos ('admin' ou 'student')

**Dashboard vazio:**
- Execute o script `create-users.sql` completo para criar dados de exemplo
- Verifique se o admin está vinculado corretamente ao aluno

---

## 🎯 Próximas Funcionalidades (Futuro)

- Sistema de pagamento integrado (Stripe/Mercado Pago)
- Biblioteca de vídeos de exercícios
- Chat entre aluno e personal
- Relatórios e gráficos automáticos
- Notificações push
- PWA (Progressive Web App)
- Modo offline

---

**Sistema desenvolvido por Bolt.new** 🚀
**Projeto: App Personal - FitManage MVP**
**Conexão: Supabase Project ID `geyewuecsyfzosypdyfk`**
