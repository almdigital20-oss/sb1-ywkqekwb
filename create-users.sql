-- Execute este SQL no SQL Editor do Supabase Dashboard
-- https://supabase.com/dashboard/project/geyewuecsyfzosypdyfk/sql/new

-- PASSO 1: Vá em Authentication > Users e crie manualmente:
-- 1. Email: admin@fitmanage.com | Senha: admin | Auto Confirm: ✅
-- 2. Email: aluno@fitmanage.com | Senha: aluno | Auto Confirm: ✅

-- PASSO 2: Após criar os usuários acima, copie os IDs e execute este SQL:

-- Substitua pelos IDs reais dos usuários criados
DO $$
DECLARE
  v_admin_id uuid := 'COLE_AQUI_O_ID_DO_ADMIN'; -- Pegue em Authentication > Users
  v_student_id uuid := 'COLE_AQUI_O_ID_DO_ALUNO'; -- Pegue em Authentication > Users
  v_student_record_id uuid;
BEGIN
  -- Criar perfil do admin
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (v_admin_id, 'admin@fitmanage.com', 'Administrador', 'admin')
  ON CONFLICT (id) DO UPDATE SET role = 'admin';

  -- Criar perfil do aluno
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (v_student_id, 'aluno@fitmanage.com', 'João Silva', 'student')
  ON CONFLICT (id) DO UPDATE SET role = 'student';

  -- Criar registro de aluno vinculado ao admin
  INSERT INTO students (user_id, admin_id, full_name, email, age, goal, general_notes, is_active)
  VALUES (
    v_student_id,
    v_admin_id,
    'João Silva',
    'aluno@fitmanage.com',
    25,
    'Hipertrofia',
    'Aluno motivado e dedicado',
    true
  )
  RETURNING id INTO v_student_record_id;

  -- Adicionar treinos de exemplo para Segunda
  INSERT INTO workouts (student_id, admin_id, day_of_week, exercise_name, muscle_group, sets, reps, rest_seconds, notes, order_index)
  VALUES
    (v_student_record_id, v_admin_id, 'monday', 'Supino Reto', 'Peito', 4, '8-10', 90, 'Manter a técnica correta', 0),
    (v_student_record_id, v_admin_id, 'monday', 'Supino Inclinado', 'Peito', 3, '10-12', 60, '', 1),
    (v_student_record_id, v_admin_id, 'monday', 'Crucifixo', 'Peito', 3, '12-15', 60, '', 2),
    (v_student_record_id, v_admin_id, 'monday', 'Tríceps Testa', 'Tríceps', 3, '12', 60, '', 3);

  -- Adicionar treinos de exemplo para Terça
  INSERT INTO workouts (student_id, admin_id, day_of_week, exercise_name, muscle_group, sets, reps, rest_seconds, notes, order_index)
  VALUES
    (v_student_record_id, v_admin_id, 'tuesday', 'Agachamento Livre', 'Pernas', 4, '8-10', 120, 'Descer até paralelo', 0),
    (v_student_record_id, v_admin_id, 'tuesday', 'Leg Press 45°', 'Pernas', 3, '12-15', 90, '', 1),
    (v_student_record_id, v_admin_id, 'tuesday', 'Cadeira Extensora', 'Quadríceps', 3, '15', 60, '', 2),
    (v_student_record_id, v_admin_id, 'tuesday', 'Mesa Flexora', 'Posterior', 3, '12', 60, '', 3);

  -- Adicionar treinos de exemplo para Quarta
  INSERT INTO workouts (student_id, admin_id, day_of_week, exercise_name, muscle_group, sets, reps, rest_seconds, notes, order_index)
  VALUES
    (v_student_record_id, v_admin_id, 'wednesday', 'Remada Curvada', 'Costas', 4, '8-10', 90, '', 0),
    (v_student_record_id, v_admin_id, 'wednesday', 'Puxada Frontal', 'Costas', 3, '10-12', 60, '', 1),
    (v_student_record_id, v_admin_id, 'wednesday', 'Remada Unilateral', 'Costas', 3, '12', 60, '', 2),
    (v_student_record_id, v_admin_id, 'wednesday', 'Rosca Direta', 'Bíceps', 3, '12', 60, '', 3);

  -- Adicionar treinos de exemplo para Quinta
  INSERT INTO workouts (student_id, admin_id, day_of_week, exercise_name, muscle_group, sets, reps, rest_seconds, notes, order_index)
  VALUES
    (v_student_record_id, v_admin_id, 'thursday', 'Desenvolvimento', 'Ombros', 4, '8-10', 90, '', 0),
    (v_student_record_id, v_admin_id, 'thursday', 'Elevação Lateral', 'Ombros', 3, '12-15', 60, '', 1),
    (v_student_record_id, v_admin_id, 'thursday', 'Elevação Frontal', 'Ombros', 3, '12', 60, '', 2);

  -- Adicionar treinos de exemplo para Sexta
  INSERT INTO workouts (student_id, admin_id, day_of_week, exercise_name, muscle_group, sets, reps, rest_seconds, notes, order_index)
  VALUES
    (v_student_record_id, v_admin_id, 'friday', 'Stiff', 'Posterior', 4, '10-12', 90, 'Manter costas retas', 0),
    (v_student_record_id, v_admin_id, 'friday', 'Avanço', 'Pernas', 3, '12', 60, '', 1),
    (v_student_record_id, v_admin_id, 'friday', 'Panturrilha em Pé', 'Panturrilha', 4, '15-20', 45, '', 2);

  -- Adicionar assinatura ativa (vence em 5 dias - vai aparecer no alerta)
  INSERT INTO subscriptions (student_id, admin_id, amount, start_date, due_date, recurrence, status)
  VALUES (
    v_student_record_id,
    v_admin_id,
    150.00,
    CURRENT_DATE - INTERVAL '25 days',
    CURRENT_DATE + INTERVAL '5 days',
    'monthly',
    'active'
  );

  -- Adicionar alguns registros de peso
  INSERT INTO weight_logs (student_id, weight_kg, log_date)
  VALUES
    (v_student_record_id, 82.5, CURRENT_DATE - INTERVAL '30 days'),
    (v_student_record_id, 81.8, CURRENT_DATE - INTERVAL '23 days'),
    (v_student_record_id, 81.2, CURRENT_DATE - INTERVAL '16 days'),
    (v_student_record_id, 80.5, CURRENT_DATE - INTERVAL '9 days'),
    (v_student_record_id, 80.0, CURRENT_DATE - INTERVAL '2 days');

  RAISE NOTICE 'Usuários criados com sucesso!';
  RAISE NOTICE 'Admin ID: %', v_admin_id;
  RAISE NOTICE 'Student ID: %', v_student_id;
  RAISE NOTICE 'Student Record ID: %', v_student_record_id;
END $$;
