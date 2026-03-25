const mongoose = require('mongoose');

const produtoSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: [true, 'Nome e obrigatorio'],
    trim: true
  },
  descricao: {
    type: String,
    default: ''
  },
  preco: {
    type: Number,
    required: [true, 'Preco e obrigatorio'],
    min: [0, 'Preco nao pode ser negativo']
  },
  categoria: {
    type: String,
    required: [true, 'Categoria e obrigatoria'],
    enum: {
      values: ['Eletronicos', 'Roupas', 'Alimentos', 'Livros', 'Outros'],
      message: 'Categoria invalida'
    }
  },
  estoque: {
    type: Number,
    default: 0,
    min: 0
  },
  ativo: {
    type: Boolean,
    default: true
  },
  criadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario'
  }
}, { timestamps: true });

module.exports = mongoose.model('Produto', produtoSchema);
