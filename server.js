const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const app = express();

app.use(bodyParser.json());
app.use(express.static(__dirname));

// Conexão com MySQL
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', 
  database: 'culinari'
});

db.connect(err => {
  if (err) throw err;
  console.log('✅ Conectado ao banco Culinari!');
});

// LOGIN
app.post('/login', (req, res) => {
  const { email, senha } = req.body;
  db.query('SELECT * FROM usuarios WHERE email=? AND senha=?', [email, senha], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length > 0) res.json({ success: true, user: results[0] });
    else res.json({ success: false });
  });
});

// LISTAR RECEITAS
app.get('/receitas', (req, res) => {
  const { categoria, pagina = 1 } = req.query;
  const limit = 4;
  const offset = (pagina - 1) * limit;
  let sql = 'SELECT r.*, u.nome AS autor FROM receitas r JOIN usuarios u ON r.usuario_id = u.id';
  let params = [];
  if (categoria) {
    sql += ' WHERE r.categoria = ?';
    params.push(categoria);
  }
  sql += ' ORDER BY r.data_criacao DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);
  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// PUBLICAR RECEITA
app.post('/receitas', (req, res) => {
  const { usuario_id, titulo, categoria, descricao, tempo_preparo, tempo_cozimento, rendimento } = req.body;
  const sql = 'INSERT INTO receitas (usuario_id, titulo, categoria, descricao, tempo_preparo, tempo_cozimento, rendimento) VALUES (?, ?, ?, ?, ?, ?, ?)';
  db.query(sql, [usuario_id, titulo, categoria, descricao, tempo_preparo, tempo_cozimento, rendimento], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ success: true, id: result.insertId });
  });
});

// FAVORITOS
app.post('/favoritos', (req, res) => {
  const { usuario_id, receita_id } = req.body;
  // verifica se já favoritou
  db.query('SELECT * FROM favoritos WHERE usuario_id=? AND receita_id=?', [usuario_id, receita_id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length > 0) {
      db.query('DELETE FROM favoritos WHERE usuario_id=? AND receita_id=?', [usuario_id, receita_id]);
      res.json({ action: 'removed' });
    } else {
      db.query('INSERT INTO favoritos (usuario_id, receita_id) VALUES (?, ?)', [usuario_id, receita_id]);
      res.json({ action: 'added' });
    }
  });
});

// AVALIACOES
app.post('/avaliacoes', (req, res) => {
  const { usuario_id, receita_id, comentario } = req.body;
  if (!comentario || comentario.length < 2) return res.status(400).json({ error: 'Comentário inválido' });
  db.query('INSERT INTO avaliacoes (usuario_id, receita_id, comentario) VALUES (?, ?, ?)', [usuario_id, receita_id, comentario], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ success: true });
  });
});

app.listen(3000, () => console.log('🚀 Servidor rodando em http://localhost:3000'));
