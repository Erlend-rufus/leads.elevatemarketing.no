/* Eget leadskjema (erstatter Typeform, desember 2026).
   Sender til Netlify Forms og sender så den besøkende videre:
   - data-nei-hvis: regler adskilt med «|», betingelser i én regel med «&»,
     hver betingelse er felt=verdi. Treffer én regel, går vi til data-nei.
   - ellers data-ok, med feltene i data-ok-params lagt på som query.
   UTM, fbclid og gclid fra adressen fylles inn i skjulte felter. */
(function () {
  var SPORING = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'angle', 'fbclid', 'gclid'];
  var sp;
  try { sp = new URLSearchParams(location.search); } catch (e) { sp = null; }

  document.querySelectorAll('form[data-em-skjema]').forEach(function (f) {
    SPORING.forEach(function (k) {
      var el = f.querySelector('input[name="' + k + '"]');
      if (el && sp && sp.get(k)) el.value = sp.get(k);
    });

    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!f.reportValidity()) return;
      var knapp = f.querySelector('button[type="submit"]');
      var feil = f.querySelector('.skjema-feil');
      if (knapp) { knapp.disabled = true; knapp.textContent = 'Sender ...'; }
      if (feil) feil.hidden = true;

      var data = new FormData(f);
      var verdi = function (k) { return String(data.get(k) || ''); };

      var nei = String(f.getAttribute('data-nei-hvis') || '').split('|').some(function (regel) {
        regel = regel.trim();
        if (!regel) return false;
        return regel.split('&').every(function (b) {
          var d = b.split('=');
          return verdi(d[0].trim()) === d.slice(1).join('=').trim();
        });
      });
      data.set('kvalifisert', nei ? 'nei' : 'ja');

      var mal;
      if (nei) {
        mal = f.getAttribute('data-nei');
      } else {
        var q = new URLSearchParams();
        String(f.getAttribute('data-ok-params') || '').split(',').forEach(function (k) {
          k = k.trim();
          if (k && verdi(k)) q.set(k, verdi(k));
        });
        mal = f.getAttribute('data-ok') + (q.toString() ? '?' + q.toString() : '');
      }

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data).toString()
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        location.href = mal;
      }).catch(function () {
        if (knapp) { knapp.disabled = false; knapp.textContent = knapp.getAttribute('data-tekst') || 'Send'; }
        if (feil) feil.hidden = false;
      });
    });
  });
})();
