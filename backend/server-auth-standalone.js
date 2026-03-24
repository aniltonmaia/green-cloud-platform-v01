const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8080',
  credentials: true
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // limite de 100 requisições por IP
  message: {
    error: 'Muitas requisições. Tente novamente mais tarde.'
  }
});

app.use(limiter);
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Dados mock para demonstração
const mockData = {
  organizations: [
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'TechCorp Solutions',
      description: 'Empresa de tecnologia com foco em cloud computing',
      industry: 'Tecnologia',
      created_at: new Date().toISOString()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      name: 'GreenData Center',
      description: 'Datacenter especializado em soluções sustentáveis',
      industry: 'Datacenter',
      created_at: new Date().toISOString()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440003',
      name: 'FinanceHub',
      description: 'Instituição financeira com múltiplos datacenters',
      industry: 'Financeiro',
      created_at: new Date().toISOString()
    }
  ],
  datacenters: [
    {
      id: '550e8400-e29b-41d4-a716-446655440101',
      organization_id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'São Paulo Datacenter',
      location: 'São Paulo, SP',
      total_area_m2: 5000.00,
      total_power_capacity_kw: 2500.00,
      created_at: new Date().toISOString()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440102',
      organization_id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'Rio de Janeiro Datacenter',
      location: 'Rio de Janeiro, RJ',
      total_area_m2: 3500.00,
      total_power_capacity_kw: 1800.00,
      created_at: new Date().toISOString()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440103',
      organization_id: '550e8400-e29b-41d4-a716-446655440002',
      name: 'EcoCampus',
      location: 'Campinas, SP',
      total_area_m2: 8000.00,
      total_power_capacity_kw: 5000.00,
      created_at: new Date().toISOString()
    }
  ],
  assets: [
    {
      id: '550e8400-e29b-41d4-a716-446655440201',
      datacenter_id: '550e8400-e29b-41d4-a716-446655440101',
      asset_type_id: 1,
      name: 'Web Server 01',
      model: 'PowerEdge R740',
      manufacturer: 'Dell',
      serial_number: 'DL001234567',
      purchase_date: '2023-01-15',
      warranty_expiry: '2026-01-15',
      status: 'active',
      created_at: new Date().toISOString()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440202',
      datacenter_id: '550e8400-e29b-41d4-a716-446655440101',
      asset_type_id: 1,
      name: 'Database Server 01',
      model: 'ProLiant DL380',
      manufacturer: 'HP',
      serial_number: 'HP001234568',
      purchase_date: '2023-02-20',
      warranty_expiry: '2026-02-20',
      status: 'active',
      created_at: new Date().toISOString()
    }
  ]
};

// Rotas de autenticação standalone
const authRoutes = require('./routes/auth-standalone');
app.use('/api/auth', authRoutes);

// Rotas de saúde
app.get('/health', async (req, res) => {
  try {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: 'standalone_mode'
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});

// Rotas da API
app.get('/api/organizations', (req, res) => {
  res.json({
    organizations: mockData.organizations,
    total: mockData.organizations.length
  });
});

app.get('/api/organizations/:id', (req, res) => {
  const org = mockData.organizations.find(o => o.id === req.params.id);
  if (!org) {
    return res.status(404).json({ error: 'Organization not found' });
  }
  res.json(org);
});

app.get('/api/datacenters', (req, res) => {
  const { organization_id } = req.query;
  let datacenters = mockData.datacenters;
  
  if (organization_id) {
    datacenters = datacenters.filter(dc => dc.organization_id === organization_id);
  }
  
  res.json({
    datacenters: datacenters,
    total: datacenters.length
  });
});

app.get('/api/datacenters/:id', (req, res) => {
  const dc = mockData.datacenters.find(d => d.id === req.params.id);
  if (!dc) {
    return res.status(404).json({ error: 'Datacenter not found' });
  }
  res.json(dc);
});

app.get('/api/assets', (req, res) => {
  const { datacenter_id } = req.query;
  let assets = mockData.assets;
  
  if (datacenter_id) {
    assets = assets.filter(a => a.datacenter_id === datacenter_id);
  }
  
  res.json({
    assets: assets,
    total: assets.length
  });
});

app.get('/api/assets/:id', (req, res) => {
  const asset = mockData.assets.find(a => a.id === req.params.id);
  if (!asset) {
    return res.status(404).json({ error: 'Asset not found' });
  }
  res.json(asset);
});

app.post('/api/assets', (req, res) => {
  const newAsset = {
    id: Date.now().toString(),
    ...req.body,
    created_at: new Date().toISOString()
  };
  mockData.assets.push(newAsset);
  res.status(201).json(newAsset);
});

app.post('/api/organizations', (req, res) => {
  const newOrg = {
    id: Date.now().toString(),
    ...req.body,
    created_at: new Date().toISOString()
  };
  mockData.organizations.push(newOrg);
  res.status(201).json(newOrg);
});

app.post('/api/datacenters', (req, res) => {
  const newDc = {
    id: Date.now().toString(),
    ...req.body,
    created_at: new Date().toISOString()
  };
  mockData.datacenters.push(newDc);
  res.status(201).json(newDc);
});

// Rota de analytics
app.get('/api/analytics/summary', (req, res) => {
  res.json({
    total_organizations: mockData.organizations.length,
    total_datacenters: mockData.datacenters.length,
    total_assets: mockData.assets.length,
    total_power_capacity: mockData.datacenters.reduce((sum, dc) => sum + dc.total_power_capacity_kw, 0),
    total_area: mockData.datacenters.reduce((sum, dc) => sum + dc.total_area_m2, 0)
  });
});

// Rota de documentação
app.get('/api', (req, res) => {
  res.json({
    name: 'Green Cloud Analytics API',
    version: '1.0.0 (Standalone with Auth)',
    description: 'API para análise de eficiência energética e carbono em datacenters',
    mode: 'standalone_with_auth',
    endpoints: {
      health: '/health',
      auth: '/api/auth/*',
      assets: '/api/assets',
      organizations: '/api/organizations',
      datacenters: '/api/datacenters',
      analytics: '/api/analytics/summary'
    },
    documentation: 'https://github.com/green-cloud/analytics-docs'
  });
});

// Middleware de tratamento de erros
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Rota não encontrada
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Green Cloud Backend API running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 API documentation: http://localhost:${PORT}/api`);
  console.log(`🔧 Mode: Standalone with Authentication`);
  console.log(`🔐 Login: admin / GreenCloud2026!`);
});
