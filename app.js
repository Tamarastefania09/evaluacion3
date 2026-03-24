const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const PORT = 3000;

app.use(express.json());

const db = new Database('productos.db');

// Crear tabla productos
db.exec(`
  CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    stock INTEGER NOT NULL,
    precio REAL NOT NULL
  )
`);

// Insertar 3 productos iniciales SI la tabla está vacía
const count = db.prepare('SELECT COUNT(*) as cnt FROM productos').get().cnt;
if (count === 0) {
  db.exec(`
    INSERT INTO productos (nombre, stock, precio) VALUES
    ('Teclado USB', 25, 35000),
    ('Mouse Óptico', 50, 8500),
    ('Monitor 24"', 8, 180000)
  `);
}

// 1. GET /productos → TODOS
app.get('/productos', (req, res) => {
  const productos = db.prepare('SELECT * FROM productos').all();
  res.json(productos);
});

// 2. GET /productos/:id → UNO o "no encontrado"
app.get('/productos/:id', (req, res) => {
  const id = req.params.id;
  const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(id);
  if (producto) {
    res.json(producto);
  } else {
    res.status(404).json({ mensaje: 'Producto no encontrado' });
  }
});

// Servidor puerto 3000
app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});
