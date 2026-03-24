const bcrypt = require('bcryptjs');

const password = 'GreenCloud2026!';
const hash = '$2a$10$xdiLXP59Cq7iVHFummUP..qhKohq/7X4lLGK2kqNJHIHkTbPfO8PG';

console.log('Senha:', password);
console.log('Hash:', hash);
console.log('Tamanho do hash:', hash.length);

// Testar comparação
bcrypt.compare(password, hash, (err, result) => {
    if (err) {
        console.error('Erro na comparação:', err);
    } else {
        console.log('Resultado da comparação:', result);
    }
});

// Gerar novo hash
const newHash = bcrypt.hashSync(password, 10);
console.log('Novo hash:', newHash);
console.log('Tamanho do novo hash:', newHash.length);

// Testar novo hash
bcrypt.compare(password, newHash, (err, result) => {
    if (err) {
        console.error('Erro na comparação:', err);
    } else {
        console.log('Resultado do novo hash:', result);
    }
});
