const $ = id => document.getElementById(id);
let pseudo = null, liens = {};
const show = p => {
  pseudo = p;
  $('pseudo').textContent = p || 'Non connecté';
  $('compte').textContent = p ? 'Changer de compte' : 'Se connecter';
  $('play').disabled = !p;
  $('msg').textContent = p ? 'Prêt' : 'Connecte-toi pour jouer.';
};
const fail = e => { $('msg').textContent = e.message; };
$('compte').onclick = async () => {
  try {
    if (pseudo) { await api.logout(); show(null); }
    show(await api.login());
  } catch (e) { fail(e); }
};
$('play').onclick = async () => {
  $('play').disabled = $('compte').disabled = true;
  try { await api.play($('ram').value); } catch (e) { fail(e); }
  $('play').disabled = $('compte').disabled = false;
};
const page = reglages => {
  $('reglages').hidden = !reglages; $('home').hidden = reglages;
  $('param').className = reglages ? 'on' : ''; $('accueil').className = reglages ? '' : 'on';
};
$('accueil').onclick = () => page(false);
$('param').onclick = () => page(true);
document.querySelectorAll('[data-lien]').forEach(b => b.onclick = () => {
  const url = liens[b.dataset.lien];
  if (url) window.open(url); else $('msg').textContent = 'Bientôt disponible.';
});
$('ram').value = localStorage.getItem('ram') || 3;
$('go').textContent = $('ram').value;
$('ram').oninput = () => { $('go').textContent = $('ram').value; localStorage.setItem('ram', $('ram').value); };
api.onEtat(({ msg, pct }) => { $('msg').textContent = msg; if (pct >= 0) $('bar').value = pct; });
show(null);
api.resume().then(p => p && show(p)).catch(fail);
const ping = () => api.info().then(i => {
  liens = i.liens;
  for (const k of ['nouveaute', 'evenement', 'top']) if (i.textes[k]) $(k).textContent = i.textes[k];
  $('joueurs').textContent = i.n === null ? 'Serveur hors ligne' : `Serveur : ${i.n} joueur${i.n > 1 ? 's' : ''} en ligne`;
});
ping(); setInterval(ping, 30000);
