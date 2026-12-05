/* Contact: fits one laptop screen. The email is the centrepiece; a small portrait with
   place and local time; the other channels in one quiet row.
   Wording: content/contact.json. Addresses and profile links: content/site.json → links; place: person.location. */
(function () {
  "use strict";
  const { url, esc, fill, ICON, cv, getJSON, $ } = window.Site;
  const IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none"/></svg>';
  const COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></svg>';

  /* minutes the given time zone is ahead of the visitor's */
  const ahead = (tz) => { const now = new Date(); now.setSeconds(0, 0); return Math.round((Date.parse(now.toLocaleString("en-US", { timeZone: tz })) - Date.parse(now.toLocaleString("en-US"))) / 60000); };

  Promise.all([cv(), getJSON("content/contact.json")]).then(([d, C]) => {
    const L = d.links, P = d.person, T = C.text;
    const links = [
      { k: T.github, href: L.github, icon: ICON.github },
      { k: T.linkedin, href: L.linkedin, icon: ICON.linkedin },
      { k: T.instagram, href: L.instagram, icon: IG },
      { k: T.cv, href: url(L.cv), icon: ICON.download, dl: true },
    ].filter((x) => x.href);

    $("#contact-root").innerHTML = `
      <section class="ct wrap" aria-labelledby="c-h">
        <div class="ct-main">
          <h1 id="c-h">${esc(T.heading)}</h1>
          <p class="ct-lede">${esc(T.lede)}</p>
          <a class="ct-addr" href="mailto:${esc(L.emailPrimary)}">${esc(L.emailPrimary).replace("@", "<wbr>@")}</a>
          <div class="ct-actions">
            <a class="btn btn--solid" href="mailto:${esc(L.emailPrimary)}">${ICON.mail} ${esc(T.write)}</a>
            <button type="button" class="btn ct-copy" data-copy="${esc(L.emailPrimary)}">${COPY} <span>${esc(T.copy)}</span></button>
          </div>
          ${L.emailPersonal ? `<p class="ct-alt">${esc(T.or)} <a href="mailto:${esc(L.emailPersonal)}">${esc(L.emailPersonal)}</a></p>` : ""}
          <p class="sr-only" role="status" aria-live="polite" id="ct-status"></p>
        </div>

        <aside class="ct-side" aria-label="${esc(T.whereLabel)}">
          <img class="ct-photo" src="${url(T.photo)}" alt="${esc(T.photoAlt)}" width="720" height="720">
          <p class="ct-place">${esc(P.location)}</p>
          <p class="ct-time"><span class="mono" id="ct-clock">--:--</span> <span class="mono ct-tz">${esc(T.timeZoneName)}</span> <span id="ct-diff"></span></p>
        </aside>

        <ul class="ct-links" aria-label="${esc(T.linksLabel)}">
          ${links.map((e) => `<li><a href="${esc(e.href)}"${e.dl ? "" : ' rel="noopener"'}>${e.icon}<span>${esc(e.k)}</span></a></li>`).join("")}
        </ul>
      </section>`;

    const status = $("#ct-status");
    document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
      const text = b.dataset.copy;
      try { await navigator.clipboard.writeText(text); }
      catch (e) { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); }
      const label = b.querySelector("span");
      b.classList.add("done"); label.textContent = T.copied;
      status.textContent = fill(T.copiedStatus, { address: text });
      clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove("done"); label.textContent = T.copy; }, 1800);
    }));

    // local time where I am, and how far ahead or behind the visitor that is
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: T.timeZone });
    const tick = () => {
      $("#ct-clock").textContent = fmt.format(new Date());
      const mins = ahead(T.timeZone);
      const h = Math.floor(Math.abs(mins) / 60), m = Math.abs(mins) % 60;
      const span = [h ? `${h} ${T.hours}` : "", m ? `${m} ${T.minutes}` : ""].filter(Boolean).join(" ");
      $("#ct-diff").textContent = mins === 0 ? T.sameZone : fill(mins > 0 ? T.ahead : T.behind, { span });
    };
    tick(); setInterval(tick, 20000);
  });
})();
