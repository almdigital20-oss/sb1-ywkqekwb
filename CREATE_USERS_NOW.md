# 🚀 Criar Usuários AGORA - Guia Rápido (2 minutos)

## Método Automático - Copie e Cole

### PASSO 1: Criar os 2 usuários no Supabase

**Acesse:** https://supabase.com/dashboard/project/geyewuecsyfzosypdyfk/auth/users

Clique em **"Add user"** duas vezes e crie:

1. **Admin**
   - Email: `admin@fitmanage.com`
   - Password: `admin`
   - ✅ Auto Confirm User

2. **Aluno**
   - Email: `aluno@fitmanage.com`
   - Password: `aluno`
   - ✅ Auto Confirm User

---

### PASSO 2: Copiar IDs e Executar SQL

Após criar os usuários, você verá os **User UID** na lista.

**Acesse:** https://supabase.com/dashboard/project/geyewuecsyfzosypdyfk/sql/new

**Copie TODO o SQL abaixo, SUBSTITUA os IDs, e execute:**

```sql
-- ============================================
-- CONFIGURAÇÃO AUTOMÁTICA DO FITMANAGE
-- ============================================
-- IMPORTANTE: Substitua os IDs abaixo pelos IDs reais dos usuários que você criou!

DO $$
DECLARE
  -- ⚠️ COLE AQUI OS IDs DOS USUÁRIOS QUE VOCÊ ACABOU DE CRIAR
  v_admin_id uuid := 'SUBSTITUA_PELO_ID_DO_ADMIN';
  v_student_id uuid := 'SUBSTITUA_PELO_ID_DO_ALUNO';

  -- Variável para armazenar o ID do registro do aluno
  v_student_record_id uuid;
BEGIN

  -- ============================================
  -- 1. CRIAR PERFIS
  -- ============================================
  RAISE NOTICE '✅ Criando perfis...';

  INSERT INTO profiles (id, email, full_name, role)
  VALUES
    (v_admin_id, 'admin@fitmanage.com', 'Administrador', 'admin'),
    (v_student_id, 'aluno@fitmanage.com', 'João Silva', 'student')
  ON CONFLICT (id) DO UPDATE
  SET role = EXCLUDED.role,
      full_name = EXCLUDED.full_name;

  -- ============================================
  -- 2. CRIAR REGISTRO DE ALUNO
  -- ============================================
  RAISE NOTICE '✅ Criando registro de aluno...';

  INSERT INTO students (user_id, admin_id, full_name, email, age, goal, general_notes, is_active)
  VALUES (
    v_student_id,
    v_admin_id,
    'João Silva',
    'aluno@fitmanage.com',
    25,
    'Hipertrofia',
    'Aluno motivado e dedicado aos treinos',
    true
  )
  ON CONFLICT DO NOTHING
  RETURNING id INTO v_student_record_id;

  -- Se já existe, pegar o ID
  IF v_student_record_id IS NULL THEN
    SELECT id INTO v_student_record_id
    FROM students
    WHERE user_id = v_student_id
    LIMIT 1;
  END IF;

  -- ============================================
  -- 3. CRIAR TREINOS - SEGUNDA (PEITO/TRÍCEPS)
  -- ============================================
  RAISE NOTICE '✅ Criando treinos de Segunda-feira...';

  INSERT INTO workouts (student_id, admin_id, day_of_week, exercise_name, muscle_group, sets, reps, rest_seconds, notes, order_index)
  VALUES
    (v_student_record_id, v_admin_id, 'monday', 'Supino Reto com Barra', 'Peito', 4, '8-10', 90, 'Manter a técnica correta e controlar a descida', 0),
    (v_student_record_id, v_admin_id, 'monday', 'Supino Inclinado', 'Peito Superior', 3, '10-12', 60, 'Focar na contração', 1),
    (v_student_record_id, v_admin_id, 'monday', 'Crucifixo Inclinado', 'Peito', 3, '12-15', 60, '', 2),
    (v_student_record_id, v_admin_id, 'monday', 'Tríceps Testa', 'Tríceps', 3, '12', 60, '', 3),
    (v_student_record_id, v_admin_id, 'monday', 'Tríceps Corda', 'Tríceps', 3, '15', 45, '', 4)
  ON CONFLICT DO NOTHING;

  -- ============================================
  -- 4. CRIAR TREINOS - TERÇA (PERNAS)
  -- ============================================
  RAISE NOTICE '✅ Criando treinos de Terça-feira...';

  INSERT INTO workouts (student_id, admin_id, day_of_week, exercise_name, muscle_group, sets, reps, rest_seconds, notes, order_index)
  VALUES
    (v_student_record_id, v_admin_id, 'tuesday', 'Agachamento Livre', 'Pernas', 4, '8-10', 120, 'Descer até paralelo, manter costas retas', 0),
    (v_student_record_id, v_admin_id, 'tuesday', 'Leg Press 45°', 'Pernas', 4, '12-15', 90, 'Descer até 90 graus', 1),
    (v_student_record_id, v_admin_id, 'tuesday', 'Cadeira Extensora', 'Quadríceps', 3, '15', 60, 'Focar na contração', 2),
    (v_student_record_id, v_admin_id, 'tuesday', 'Mesa Flexora', 'Posterior', 3, '12', 60, '', 3),
    (v_student_record_id, v_admin_id, 'tuesday', 'Panturrilha no Leg', 'Panturrilha', 4, '20', 45, '', 4)
  ON CONFLICT DO NOTHING;

  -- ============================================
  -- 5. CRIAR TREINOS - QUARTA (COSTAS/BÍCEPS)
  -- ============================================
  RAISE NOTICE '✅ Criando treinos de Quarta-feira...';

  INSERT INTO workouts (student_id, admin_id, day_of_week, exercise_name, muscle_group, sets, reps, rest_seconds, notes, order_index)
  VALUES
    (v_student_record_id, v_admin_id, 'wednesday', 'Barra Fixa', 'Costas', 4, '8-10', 90, 'Usar peso adicional se necessário', 0),
    (v_student_record_id, v_admin_id, 'wednesday', 'Remada Curvada', 'Costas', 4, '8-10', 90, '', 1),
    (v_student_record_id, v_admin_id, 'wednesday', 'Puxada Frontal', 'Dorsal', 3, '10-12', 60, '', 2),
    (v_student_record_id, v_admin_id, 'wednesday', 'Remada Cavalinho', 'Costas', 3, '12', 60, '', 3),
    (v_student_record_id, v_admin_id, 'wednesday', 'Rosca Direta', 'Bíceps', 3, '12', 60, '', 4),
    (v_student_record_id, v_admin_id, 'wednesday', 'Rosca Martelo', 'Bíceps', 3, '12', 60, '', 5)
  ON CONFLICT DO NOTHING;

  -- ============================================
  -- 6. CRIAR TREINOS - QUINTA (OMBROS)
  -- ============================================
  RAISE NOTICE '✅ Criando treinos de Quinta-feira...';

  INSERT INTO workouts (student_id, admin_id, day_of_week, exercise_name, muscle_group, sets, reps, rest_seconds, notes, order_index)
  VALUES
    (v_student_record_id, v_admin_id, 'thursday', 'Desenvolvimento com Barra', 'Ombros', 4, '8-10', 90, '', 0),
    (v_student_record_id, v_admin_id, 'thursday', 'Elevação Lateral', 'Ombros', 3, '12-15', 60, 'Manter cotovelos levemente flexionados', 1),
    (v_student_record_id, v_admin_id, 'thursday', 'Elevação Frontal', 'Ombros', 3, '12', 60, '', 2),
    (v_student_record_id, v_admin_id, 'thursday', 'Crucifixo Inverso', 'Ombro Posterior', 3, '15', 60, '', 3),
    (v_student_record_id, v_admin_id, 'thursday', 'Encolhimento', 'Trapézio', 3, '15', 60, '', 4)
  ON CONFLICT DO NOTHING;

  -- ============================================
  -- 7. CRIAR TREINOS - SEXTA (PERNAS/POSTERIOR)
  -- ============================================
  RAISE NOTICE '✅ Criando treinos de Sexta-feira...';

  INSERT INTO workouts (student_id, admin_id, day_of_week, exercise_name, muscle_group, sets, reps, rest_seconds, notes, order_index)
  VALUES
    (v_student_record_id, v_admin_id, 'friday', 'Stiff', 'Posterior', 4, '10-12', 90, 'Manter costas retas, descer até sentir alongamento', 0),
    (v_student_record_id, v_admin_id, 'friday', 'Avanço com Halteres', 'Pernas', 3, '12', 60, 'Alternar as pernas', 1),
    (v_student_record_id, v_admin_id, 'friday', 'Cadeira Abdutora', 'Glúteos', 3, '15', 60, '', 2),
    (v_student_record_id, v_admin_id, 'friday', 'Cadeira Adutora', 'Interno Coxa', 3, '15', 60, '', 3),
    (v_student_record_id, v_admin_id, 'friday', 'Panturrilha em Pé', 'Panturrilha', 4, '20', 45, '', 4)
  ON CONFLICT DO NOTHING;

  -- ============================================
  -- 8. CRIAR ASSINATURA (VENCE EM 5 DIAS)
  -- ============================================
  RAISE NOTICE '✅ Criando assinatura...';

  INSERT INTO subscriptions (student_id, admin_id, amount, start_date, due_date, recurrence, status)
  VALUES (
    v_student_record_id,
    v_admin_id,
    150.00,
    CURRENT_DATE - INTERVAL '25 days',
    CURRENT_DATE + INTERVAL '5 days',
    'monthly',
    'active'
  )
  ON CONFLICT DO NOTHING;

  -- ============================================
  -- 9. CRIAR REGISTROS DE PESO
  -- ============================================
  RAISE NOTICE '✅ Criando registros de peso...';

  INSERT INTO weight_logs (student_id, weight_kg, log_date)
  VALUES
    (v_student_record_id, 82.5, CURRENT_DATE - INTERVAL '30 days'),
    (v_student_record_id, 81.8, CURRENT_DATE - INTERVAL '23 days'),
    (v_student_record_id, 81.2, CURRENT_DATE - INTERVAL '16 days'),
    (v_student_record_id, 80.5, CURRENT_DATE - INTERVAL '9 days'),
    (v_student_record_id, 80.0, CURRENT_DATE - INTERVAL '2 days')
  ON CONFLICT DO NOTHING;

  -- ============================================
  -- SUCESSO!
  -- ============================================
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ CONFIGURAÇÃO CONCLUÍDA COM SUCESSO!';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Admin ID: %', v_admin_id;
  RAISE NOTICE 'Student ID: %', v_student_id;
  RAISE NOTICE 'Student Record ID: %', v_student_record_id;
  RAISE NOTICE '';
  RAISE NOTICE '📊 Dados criados:';
  RAISE NOTICE '   - 2 perfis (admin e aluno)';
  RAISE NOTICE '   - 1 aluno (João Silva)';
  RAISE NOTICE '   - 24 exercícios (distribuídos em 5 dias)';
  RAISE NOTICE '   - 1 assinatura ativa';
  RAISE NOTICE '   - 5 registros de peso';
  RAISE NOTICE '';
  RAISE NOTICE '🎯 Você pode fazer login agora!';
  RAISE NOTICE '   Admin: admin@fitmanage.com / admin';
  RAISE NOTICE '   Aluno: aluno@fitmanage.com / aluno';

END $$;
```

---

## ✅ Pronto!

Após executar o SQL, você terá:
- ✅ 2 usuários prontos para login
- ✅ 1 aluno vinculado ao admin
- ✅ 24 exercícios distribuídos pela semana
- ✅ 1 assinatura que vence em 5 dias (vai aparecer alerta)
- ✅ 5 registros de peso mostrando evolução

---

## 🚀 Fazer Login

Acesse o aplicativo e faça login com:

**Admin:** `admin@fitmanage.com` / `admin`
**Aluno:** `aluno@fitmanage.com` / `aluno`

---

**Tempo estimado:** 2 minutos ⚡
