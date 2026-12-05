/* Beyond the Lab (life/): a heading, one line, then one photo section per event (assets/js/albums.js). */
(function () {
  "use strict";
  const { esc, cv, $ } = window.Site;
  cv().then((d) => {
    const life = d.life, albums = life.albums || [], T = d.text.life;
    $("#life").innerHTML = `
      <div class="wrap">
        <header class="page-head">
          <h1>${esc(T.heading)}</h1>
          <p class="lede">${esc(life.intro)}</p>
        </header>
      </div>
      ${Gallery.render(albums, T)}`;
    Gallery.bind($("#life"), albums, T);
  });
})();
