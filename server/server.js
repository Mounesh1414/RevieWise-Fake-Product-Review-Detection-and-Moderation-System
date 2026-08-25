import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const app = express();
app.use(cors());
app.use(express.json());
const PORT = 4000;
const JWT_SECRET = 'reviewise-local-secret';
const users = [{ id: 'u1', name: 'Maya Chen', email: 'maya@reviewise.app', password: bcrypt.hashSync('demo123', 10), role: 'USER', reviewCount: 12, trustScore: 82, createdAt: '2024-02-18' }];
const products = [
  { id: 'p1', name: 'AeroSound Pro Headphones', category: 'Audio', brand: 'AeroSound', price: 129, rating: 4.6, reviews: 284, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', accent: '#e5f1ee' },
  { id: 'p2', name: 'Nomad Everyday Backpack', category: 'Travel', brand: 'Nomad Goods', price: 88, rating: 4.3, reviews: 156, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80', accent: '#f1eadd' },
  { id: 'p3', name: 'Luma Ceramic Pour Over', category: 'Kitchen', brand: 'Luma', price: 42, rating: 4.8, reviews: 92, image: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=900&q=80', accent: '#efe8ed' },
  { id: 'p4', name: 'Field Notes Linen Shirt', category: 'Apparel', brand: 'Field Notes', price: 64, rating: 4.1, reviews: 74, image: 'https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=900&q=80', accent: '#e8edf3' }
];
let reviews = [
  { id: 'r1', product: 'p1', user: 'Jordan Lee', rating: 5, title: 'Clear sound, comfortable fit', comment: 'The sound is balanced and the ear cups stay comfortable on long flights. Battery lasted almost two full workdays.', status: 'APPROVED', authenticity: 'GENUINE', risk: 'LOW', probability: 0.12, sentiment: 'POSITIVE', verified: true, createdAt: '2025-08-20' },
  { id: 'r2', product: 'p1', user: 'QuickDeals_24', rating: 5, title: 'BEST EVER!!!', comment: 'Absolutely AMAZING!!! Best product ever!!! Buy this immediately!!! 100% perfect!!!', status: 'FLAGGED', authenticity: 'SUSPICIOUS', risk: 'HIGH', probability: 0.92, sentiment: 'INTENSE POSITIVE', reasons: ['Excessive promotional language', 'Abnormal punctuation', 'High sentiment intensity'], verified: false, createdAt: '2025-08-24' },
  { id: 'r3', product: 'p2', user: 'Rina Patel', rating: 4, title: 'Thoughtful pocket layout', comment: 'Good capacity for a daily commute, with a surprisingly useful hidden pocket. The straps needed a day to soften.', status: 'APPROVED', authenticity: 'GENUINE', risk: 'LOW', probability: 0.18, sentiment: 'POSITIVE', verified: true, createdAt: '2025-08-18' },
  { id: 'r4', product: 'p3', user: 'DealHunter', rating: 5, title: 'Perfect perfect perfect', comment: 'Perfect coffee. Perfect design. Perfect gift. Everyone needs this amazing product now!!!', status: 'PENDING', authenticity: 'REVIEW', risk: 'MEDIUM', probability: 0.67, sentiment: 'INTENSE POSITIVE', reasons: ['Repeated phrases', 'Promotional language'], verified: false, createdAt: '2025-08-24' }
];
function detect(comment, rating, userReviewCount = 0, accountAgeDays = 365) { const reasons = []; let score = 0; const exclamations = (comment.match(/!/g) || []).length; if (exclamations >= 3) { score += 22; reasons.push('Abnormal punctuation'); } if (/\b(buy|best ever|100%|everyone needs|perfect)\b/i.test(comment)) { score += 24; reasons.push('Promotional language'); } if (/(\b\w+\b)(?:\s+\1){1,}/i.test(comment)) { score += 15; reasons.push('Repeated phrases'); } if (comment.length < 45) { score += 12; reasons.push('Low detail review'); } if (userReviewCount > 20) { score += 8; reasons.push('High review frequency'); } if (accountAgeDays < 30) { score += 14; reasons.push('New reviewer account'); } const probability = Math.min(0.98, Math.max(0.04, score / 100)); const risk = probability > .8 ? 'HIGH' : probability > .6 ? 'MEDIUM' : 'LOW'; return { probability, risk, authenticity: risk === 'HIGH' ? 'SUSPICIOUS' : risk === 'MEDIUM' ? 'REVIEW' : 'GENUINE', sentiment: /amazing|perfect|best|excellent/i.test(comment) ? 'INTENSE POSITIVE' : rating >= 4 ? 'POSITIVE' : 'NEUTRAL', reasons: reasons.length ? reasons : ['Natural language pattern', 'Sufficient review detail'] }; }
function auth(req, res, next) { const token = req.headers.authorization?.replace('Bearer ', ''); try { req.user = jwt.verify(token, JWT_SECRET); next(); } catch { res.status(401).json({ message: 'Authentication required' }); } }
app.get('/api/health', (_, res) => res.json({ ok: true, service: 'RevieWise API' }));
app.get('/api/products', (req, res) => { const q = (req.query.search || '').toLowerCase(); res.json(products.filter(p => !q || `${p.name} ${p.category} ${p.brand}`.toLowerCase().includes(q))); });
app.get('/api/products/:id', (req, res) => { const product = products.find(p => p.id === req.params.id); if (!product) return res.status(404).json({ message: 'Product not found' }); res.json({ product, reviews: reviews.filter(r => r.product === product.id) }); });
app.get('/api/admin/dashboard', auth, (_, res) => res.json({ stats: { users: 12430, products: 1284, reviews: 58920, suspicious: 4821, pending: 342, reports: 128 }, trend: [48, 61, 55, 72, 68, 84, 78] }));
app.get('/api/admin/reviews', auth, (_, res) => res.json(reviews.filter(r => r.status !== 'APPROVED')));
app.post('/api/auth/login', (req, res) => { const user = users.find(u => u.email === req.body.email); if (!user || !bcrypt.compareSync(req.body.password, user.password)) return res.status(401).json({ message: 'Invalid email or password' }); const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET); res.json({ token, user: { ...user, password: undefined } }); });
app.post('/api/reviews', auth, (req, res) => { const result = detect(req.body.comment, req.body.rating, 12, 200); const review = { id: `r${Date.now()}`, product: req.body.product, user: req.user.name, rating: req.body.rating, title: req.body.title, comment: req.body.comment, ...result, status: result.probability > .6 ? 'FLAGGED' : 'APPROVED', verified: false, createdAt: new Date().toISOString().slice(0, 10) }; reviews.unshift(review); res.status(201).json(review); });
app.put('/api/admin/reviews/:id/:action', auth, (req, res) => { const review = reviews.find(r => r.id === req.params.id); if (!review) return res.status(404).json({ message: 'Review not found' }); review.status = req.params.action === 'approve' ? 'APPROVED' : 'REJECTED'; res.json(review); });
app.listen(PORT, () => console.log(`RevieWise API running on http://localhost:${PORT}`));
