const express = require('express');
const router = express.Router();

// Mock de usuários para modo standalone
const mockUsers = [
    {
        id: 'admin-id',
        username: 'admin',
        email: 'admin@greencloud.com',
        first_name: 'Green',
        last_name: 'Cloud',
        role: 'admin',
        is_active: true,
        last_login: new Date().toISOString(),
        created_at: new Date().toISOString()
    }
];

// POST /api/auth/login - Login simulado
router.post('/login', (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Validação simples
        if (username === 'admin' && password === 'GreenCloud2026!') {
            const user = mockUsers[0];
            
            // Gerar token mock
            const token = 'mock-jwt-token-' + Date.now();
            
            res.json({
                message: 'Login realizado com sucesso',
                token,
                user,
                expiresIn: '24h'
            });
        } else {
            res.status(401).json({ error: 'Usuário ou senha incorretos' });
        }
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// POST /api/auth/logout - Logout simulado
router.post('/logout', (req, res) => {
    res.json({ message: 'Logout realizado com sucesso' });
});

// GET /api/auth/me - Obter dados do usuário atual
router.get('/me', (req, res) => {
    try {
        // Em modo standalone, sempre retorna o admin
        const user = mockUsers[0];
        res.json({ user });
        
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// POST /api/auth/register - Registro simulado
router.post('/register', (req, res) => {
    res.status(403).json({ error: 'Função não disponível em modo standalone' });
});

module.exports = router;
