(function () {
  "use strict";

  const tiles = Array.prototype.slice.call(document.querySelectorAll(".tile"));
  const rail = document.getElementById("rail");
  const mainImage = document.getElementById("mainImage");
  const ghostImage = document.getElementById("ghostImage");
  const mainBadge = document.getElementById("mainBadge");
  const styleName = document.getElementById("styleName");
  const styleNote = document.getElementById("styleNote");
  const styleIndex = document.getElementById("styleIndex");

  if (!tiles.length || !mainImage) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0;
  let token = 0;

  /* 预加载全部大图，切换时不闪白 */
  tiles.forEach(function (tile) {
    const img = new Image();
    img.src = tile.dataset.full;
  });

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function commit(tile, index, writeHash) {
    mainImage.src = tile.dataset.full;
    mainImage.alt = tile.dataset.name + " · 博主 B";

    mainBadge.textContent = tile.dataset.badge;
    styleName.textContent = tile.dataset.name;
    styleNote.textContent = tile.dataset.note;
    styleIndex.textContent = pad(index + 1) + " / " + pad(tiles.length);

    tiles.forEach(function (item, i) {
      const active = i === index;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", active ? "true" : "false");
      item.tabIndex = active ? 0 : -1;
    });

    current = index;

    if (writeHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", "#style-" + (index + 1));
    }
  }

  function select(index, animate) {
    const tile = tiles[index];
    if (!tile || index === current) return;

    if (!animate || reduceMotion) {
      commit(tile, index, true);
      return;
    }

    const mine = ++token;
    ghostImage.src = tile.dataset.full;
    ghostImage.alt = "";

    const show = function () {
      if (mine !== token) return;
      ghostImage.classList.add("is-visible");
      window.setTimeout(function () {
        if (mine !== token) return;
        commit(tile, index, true);
        ghostImage.classList.remove("is-visible");
      }, 340);
    };

    if (ghostImage.complete) show();
    else ghostImage.onload = show;
  }

  tiles.forEach(function (tile, index) {
    tile.addEventListener("click", function () {
      select(index, true);
    });
  });

  /* 键盘左右切换 */
  if (rail) {
    rail.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

      const step = event.key === "ArrowRight" ? 1 : -1;
      const next = (current + step + tiles.length) % tiles.length;

      event.preventDefault();
      select(next, true);
      tiles[next].focus();
    });
  }

  /* 支持用链接直接定位到某个风格 */
  const hash = window.location.hash.match(/^#style-(\d+)$/);
  if (hash) {
    const index = Math.min(Math.max(parseInt(hash[1], 10) - 1, 0), tiles.length - 1);
    if (index !== 0) commit(tiles[index], index, false);
  } else {
    styleIndex.textContent = "01 / " + pad(tiles.length);
  }

  commit(tiles[current], current, false);
})();
