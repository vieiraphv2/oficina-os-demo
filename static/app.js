// Oficina OS: small helpers. Every page also works without this file;
// the server validates and computes all totals again.

// Confirm before a destructive button: <button data-confirma="Excluir?">
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-confirma]');
  if (b && !confirm(b.dataset.confirma)) e.preventDefault();
});

// Filter a list while the user types: <input data-filtra="#lista">
function semAcento(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
document.querySelectorAll('[data-filtra]').forEach(function (campo) {
  var lista = document.querySelector(campo.dataset.filtra);
  var vazio = lista.parentElement.querySelector('.vazio');
  campo.addEventListener('input', function () {
    var q = semAcento(campo.value.trim());
    var visiveis = 0;
    Array.prototype.forEach.call(lista.children, function (li) {
      var ok = semAcento(li.textContent).indexOf(q) >= 0;
      li.hidden = !ok;
      if (ok) visiveis++;
    });
    if (vazio) vazio.hidden = visiveis > 0;
  });
});

// Same rules as parseCentavos in main.go: "80", "80,5", "1.234,56", "120.50".
function centavos(s) {
  s = s.trim();
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  else if (/\.\d{3}$/.test(s)) s = s.replace(/\./g, '');
  var n = Math.round(parseFloat(s) * 100);
  return isFinite(n) && n > 0 ? n : 0;
}
function brl(c) {
  return (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Steps 3 and 4: +/- buttons and the running total in the bottom bar.
document.querySelectorAll('form[data-total]').forEach(function (form) {
  var saida = form.querySelector('#total');
  function calcular() {
    var total = Number(form.dataset.outros) || 0;
    form.querySelectorAll('[data-item]').forEach(function (li) {
      var marca = li.querySelector('input[type=checkbox]');
      var qtd = li.querySelector('input[name^=qtd_]');
      var n = marca ? (marca.checked ? 1 : 0) : Math.max(0, parseInt(qtd.value, 10) || 0);
      li.classList.toggle('ativo', n > 0);
      total += n * centavos(li.querySelector('input[name^=preco_]').value);
    });
    saida.textContent = brl(total);
  }
  form.addEventListener('input', calcular);
  form.addEventListener('click', function (e) {
    var b = e.target.closest('[data-soma]');
    if (!b) return;
    var campo = b.parentElement.querySelector('input');
    var n = (parseInt(campo.value, 10) || 0) + Number(b.dataset.soma);
    campo.value = Math.min(999, Math.max(0, n));
    calcular();
  });
  calcular();
});
