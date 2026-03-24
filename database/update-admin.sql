-- Atualizar senha do admin
UPDATE users SET password_hash = '$2a$10$kwGZSByV4RDMfCZXBK89h.6rsiNX3JDZbvH9iV9IOV/rEF1LXUQeO' WHERE username = 'admin';

-- Verificar
SELECT username, length(password_hash), password_hash FROM users WHERE username = 'admin';
