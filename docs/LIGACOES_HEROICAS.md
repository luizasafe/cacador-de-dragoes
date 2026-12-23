# Forma Suprema das Heróicas: ligações (versão 1.90.0)

Cada arma Heróica (dourada) só libera a **Forma Suprema** (4º e último nível) se, **na partida**, você tiver uma das armas Básicas ou Avançadas listadas. Sem ela, a carta da Suprema não aparece nos baús de melhoria.

| Heróica (dourada) | Exige (Básica/Avançada) | Raridade da exigida |
|---|---|---|
| Dez Anéis | Bumerangue | Básica |
| Lâmina Sagrada | Lança de Caça | Avançada |
| Chuva de Meteoros | Funda de Pedras | Básica |
| Sopro de Dragão | Lança de Gelo | Avançada |
| Ira de Zeus | Flecha Dividida | Avançada |
| Onda de Choque | Minas de Tinta | Avançada |
| Fênix | Dardos Venenosos | Básica |
| Pincelada Divina | Balista | Avançada |

## Onde mudar no código (`index.html`)

Procure por `SUPREMA_EXIGE`, logo depois da lista `EVO`:

```js
const SUPREMA_EXIGE = {
  "Dez Anéis": ["Bumerangue"],
  "Lâmina Sagrada": ["Lança de Caça"],
  "Chuva de Meteoros": ["Funda de Pedras"],
  "Sopro de Dragão": ["Lança de Gelo"],
  "Ira de Zeus": ["Flecha Dividida"],
  "Onda de Choque": ["Minas de Tinta"],
  "Fênix": ["Dardos Venenosos"],
  "Pincelada Divina": ["Balista"]
};
```

- Os nomes têm que ser exatamente os de `ARMAS`.
- Dá para listar mais de uma arma por heróica: basta ter **uma** delas.
- Heróica fora da lista libera a Suprema sem exigir nada.

## Formas Supremas (efeitos provisórios)

Hálito do Dragão Ancião (Sopro de Dragão), Coroa de Anéis (Dez Anéis), Lâmina Eterna (Lâmina Sagrada), Apocalipse de Fogo (Chuva de Meteoros), Julgamento de Zeus (Ira de Zeus), Cataclismo (Onda de Choque), Renascimento Eterno (Fênix) e Obra Divina (Pincelada Divina). Usam efeitos que já existem; efeitos próprios ainda a fazer.

## Save de teste

O arquivo `save-teste-1.90.txt` é um código para **Perfil > Importar progresso**: conta nível 50 (tudo liberado), todas as cartas no nível 5, todos os dragões e dificuldades liberados (inclusive Infinito) e 3 decks montados com pares heróica + arma exigida:

- Deck 1: Lâmina Sagrada + Lança de Caça, Chuva de Meteoros + Funda de Pedras
- Deck 2: Dez Anéis + Bumerangue, Sopro de Dragão + Lança de Gelo
- Deck 3: Ira de Zeus + Flecha Dividida, Fênix + Dardos Venenosos
- Onda de Choque (Minas de Tinta) e Pincelada Divina (Balista) ficaram sem deck: monte você mesmo.
