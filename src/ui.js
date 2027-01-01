const $ = id => document.getElementById(id);
let pseudo = null;
const show = p => {
  pseudo = p;
  $('compte').textContent = p ? `Déconnexion (${p})` : 'Connexion Microsoft';
  $('play').disabled = !p;
  $('msg').textContent = p ? 'Prêt' : 'Connecte-toi pour jouer.';
};
const fail = e => { $('msg').textContent = e.message; };
$('compte').onclick = async () => {
  try { if (pseudo) { await api.logout(); show(null); } else show(await api.login()); } catch (e) { fail(e); }
};
$('play').onclick = async () => {
  $('play').disabled = $('compte').disabled = true;
  try { await api.play($('ram').value); } catch (e) { fail(e); }
  $('play').disabled = $('compte').disabled = false;
};
$('ram').value = localStorage.getItem('ram') || 3;
$('go').textContent = $('ram').value;
$('ram').oninput = () => { $('go').textContent = $('ram').value; localStorage.setItem('ram', $('ram').value); };
api.onEtat(({ msg, pct }) => { $('msg').textContent = msg; if (pct >= 0) $('bar').value = pct; });
api.resume().then(p => p && show(p)).catch(fail);
const ping = () => api.info().then(i => {
  $('nom').textContent = document.title = i.nom;
  $('joueurs').textContent = i.n === null ? 'Serveur hors ligne' : `${i.n} joueur${i.n > 1 ? 's' : ''}`;
});
ping(); setInterval(ping, 30000);
