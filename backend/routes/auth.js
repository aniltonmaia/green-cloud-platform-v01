const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// Middleware de validação
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Validation Error',
            details: errors.array()
        });
    }
    next();
};

// POST /api/auth/login - Login de usuário
router.post('/login', [
    body('username').notEmpty().withMessage('Nome de usuário é obrigatório'),
    body('password').notEmpty().withMessage('Senha é obrigatória')
], handleValidationErrors, async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Buscar usuário no banco
        const userQuery = await req.db.query(
            'SELECT id, username, email, password_hash, first_name, last_name, role, is_active, last_login FROM users WHERE username = $1',
            [username]
        );
        
        if (userQuery.rows.length === 0) {
            return res.status(401).json({ error: 'Usuário ou senha incorretos' });
        }
        
        const user = userQuery.rows[0];
        
        // Verificar se usuário está ativo
        if (!user.is_active) {
            return res.status(401).json({ error: 'Usuário desativado' });
        }
        
        // Verificar senha
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Usuário ou senha incorretos' });
        }
        
        // Atualizar último login
        await req.db.query(
            'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
            [user.id]
        );
        
        // Gerar token JWT
        const token = jwt.sign(
            { 
                userId: user.id, 
                username: user.username, 
                role: user.role 
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );
        
        // Salvar sessão no banco (opcional, para controle de sessões múltiplas)
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas
        await req.db.query(
            'INSERT INTO user_sessions (user_id, token_hash, expires_at, ip_address, user_agent) VALUES ($1, $2, $3, $4, $5)',
            [
                user.id,
                require('crypto').createHash('sha256').update(token).digest('hex'),
                expiresAt,
                req.ip,
                req.get('User-Agent')
            ]
        );
        
        // Retornar dados do usuário (sem senha)
        const { password_hash, ...userWithoutPassword } = user;
        
        res.json({
            message: 'Login realizado com sucesso',
            token,
            user: userWithoutPassword,
            expiresIn: JWT_EXPIRES_IN
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// POST /api/auth/logout - Logout de usuário
router.post('/logout', async (req, res) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        if (token) {
            // Remover sessão do banco
            const tokenHash = require('crypto').createHash('sha256').update(token).digest('hex');
            await req.db.query(
                'DELETE FROM user_sessions WHERE token_hash = $1',
                [tokenHash]
            );
        }
        
        res.json({ message: 'Logout realizado com sucesso' });
        
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// GET /api/auth/me - Obter dados do usuário atual
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const userQuery = await req.db.query(
            'SELECT id, username, email, first_name, last_name, role, is_active, last_login, created_at FROM users WHERE id = $1',
            [req.user.userId]
        );
        
        if (userQuery.rows.length === 0) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }
        
        res.json({ user: userQuery.rows[0] });
        
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Middleware de autenticação
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Token não fornecido' });
    }
    
    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err) {
            return res.status(403).json({ error: 'Token inválido' });
        }
        
        // Verificar se sessão ainda existe no banco
        try {
            const tokenHash = require('crypto').createHash('sha256').update(token).digest('hex');
            const sessionQuery = await req.db.query(
                'SELECT user_id FROM user_sessions WHERE token_hash = $1 AND expires_at > CURRENT_TIMESTAMP',
                [tokenHash]
            );
            
            if (sessionQuery.rows.length === 0) {
                return res.status(403).json({ error: 'Sessão expirada' });
            }
            
            req.user = decoded;
            next();
        } catch (error) {
            console.error('Token verification error:', error);
            return res.status(500).json({ error: 'Erro interno do servidor' });
        }
    });
}

// POST /api/auth/register - Registro de novo usuário (admin only)
router.post('/register', [
    body('username').isLength({ min: 3 }).withMessage('Nome de usuário deve ter pelo menos 3 caracteres'),
    body('email').isEmail().withMessage('Email inválido'),
    body('password').isLength({ min: 6 }).withMessage('Senha deve ter pelo menos 6 caracteres'),
    body('first_name').notEmpty().withMessage('Nome é obrigatório'),
    body('last_name').notEmpty().withMessage('Sobrenome é obrigatório'),
    body('role').isIn(['admin', 'manager', 'analyst', 'user']).withMessage('Role inválido')
], handleValidationErrors, authenticateToken, async (req, res) => {
    try {
        // Verificar se usuário tem permissão de admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Permissão negada' });
        }
        
        const { username, email, password, first_name, last_name, role = 'user' } = req.body;
        
        // Verificar se usuário já existe
        const existingUser = await req.db.query(
            'SELECT id FROM users WHERE username = $1 OR email = $2',
            [username, email]
        );
        
        if (existingUser.rows.length > 0) {
            return res.status(409).json({ error: 'Usuário ou email já existe' });
        }
        
        // Hash da senha
        const passwordHash = await bcrypt.hash(password, 10);
        
        // Inserir novo usuário
        const result = await req.db.query(
            'INSERT INTO users (username, email, password_hash, first_name, last_name, role) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, username, email, first_name, last_name, role, created_at',
            [username, email, passwordHash, first_name, last_name, role]
        );
        
        res.status(201).json({
            message: 'Usuário criado com sucesso',
            user: result.rows[0]
        });
        
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

module.exports = router;
module.exports.authenticateToken = authenticateToken;
