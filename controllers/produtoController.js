const Produto = require('../models/Produto');

exports.listar = async (req, res, next) => {
  try {
    const { categoria, ordem, pagina = 1, limite = 10 } = req.query;
    const filtro = { ativo: true };
    if (categoria) filtro.categoria = categoria;

    const produtos = await Produto.find(filtro)
      .sort(ordem === 'preco' ? { preco: 1 } : { createdAt: -1 })
      .skip((pagina - 1) * limite)
      .limit(Number(limite));

    const total = await Produto.countDocuments(filtro);

    res.json({
      produtos,
      total,
      pagina: Number(pagina),
      paginas: Math.ceil(total / limite)
    });
  } catch (err) {
    next(err);
  }
};

exports.buscar = async (req, res, next) => {
  try {
    const produto = await Produto.findById(req.params.id);
    if (!produto) return res.status(404).json({ erro: 'Produto nao encontrado' });
    res.json(produto);
  } catch (err) {
    next(err);
  }
};

exports.criar = async (req, res, next) => {
  try {
    req.body.criadoPor = req.userId;
    const produto = await Produto.create(req.body);
    res.status(201).json(produto);
  } catch (err) {
    next(err);
  }
};

exports.atualizar = async (req, res, next) => {
  try {
    const produto = await Produto.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!produto) return res.status(404).json({ erro: 'Produto nao encontrado' });
    res.json(produto);
  } catch (err) {
    next(err);
  }
};

exports.remover = async (req, res, next) => {
  try {
    const produto = await Produto.findByIdAndDelete(req.params.id);
    if (!produto) return res.status(404).json({ erro: 'Produto nao encontrado' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
