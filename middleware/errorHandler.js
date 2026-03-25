module.exports = (err, req, res, next) => {
  console.error('Erro:', err.message);

  // Erro de validacao do Mongoose
  if (err.name === 'ValidationError') {
    const erros = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ erro: 'Erro de validacao', detalhes: erros });
  }

  // ID invalido do MongoDB
  if (err.name === 'CastError') {
    return res.status(400).json({ erro: 'ID invalido' });
  }

  // Duplicata (unique)
  if (err.code === 11000) {
    return res.status(409).json({ erro: 'Registro duplicado' });
  }

  res.status(500).json({ erro: 'Erro interno do servidor' });
};
