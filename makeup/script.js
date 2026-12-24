(function () {
  "use strict";

  const personBtns = Array.prototype.slice.call(document.querySelectorAll(".person"));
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
  const labels = { b: "B", c: "C" };
  const total = tiles.length + 1;

  let person = "b";
  const picked = { b: 0, c: 0 };
  let token = 0;

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function srcFor(who, index) {
    return index === 0
      ? "assets/" + who + "-original.jpg"
      : "assets/" + who + "-0" + index + ".jpg";
  }

  /* 预加载全部 10 张图 */
  Object.keys(labels).forEach(function (who) {
    for (let i = 0; i <= tiles.length; i++) {
      const img = new Image();
      img.src = srcFor(who, i);
    }
  });

  function commit() {
    const index = picked[person];
    const tile = index > 0 ? tiles[index - 1] : null;

    mainImage.src = srcFor(person, index);
    mainImage.alt = (tile ? tile.dataset.name : "原始照片") + " · 博主 " + labels[person];

    mainBadge.textContent =
      "博主 " + labels[person] + " · " + (index > 0 ? "换妆 " + pad(index) : "原图");
    styleName.textContent = tile ? tile.dataset.name : "原始照片";
    styleNote.textContent = tile ? tile.dataset.note : "未上妆，作为对照基准";
    styleIndex.textContent = pad(index + 1) + " / " + pad(total);

    tiles.forEach(function (item, k) {
      const active = index === k + 1;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", active ? "true" : "false");
      item.tabIndex = active || (index === 0 && k === 0) ? 0 : -1;
    });

    personBtns.forEach(function (btn) {
      const on = btn.dataset.person === person;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function crossfade(full, done) {
    if (reduceMotion) {
      done();
      return;
    }

    const mine = ++token;
    ghostImage.src = full;
    ghostImage.alt = "";

    const show = function () {
      if (mine !== token) return;
      ghostImage.classList.add("is-visible");
      window.setTimeout(function () {
        if (mine !== token) return;
        done();
        ghostImage.classList.remove("is-visible");
      }, 300);
    };

    if (ghostImage.complete) show();
    else ghostImage.onload = show;
  }

  function render(animate) {
    if (!animate) {
      commit();
      return;
    }
    crossfade(srcFor(person, picked[person]), commit);
  }

  personBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const next = btn.dataset.person;
      if (next === person) return;
      person = next;
      render(true);
    });
  });

  tiles.forEach(function (tile, k) {
    tile.addEventListener("click", function () {
      if (picked[person] === k + 1) return;
      picked[person] = k + 1;
      render(true);
    });
  });

  /* 键盘左右切换风格 */
  if (rail) {
    rail.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

      const step = event.key === "ArrowRight" ? 1 : -1;
      const next = ((picked[person] - 1 + step + tiles.length) % tiles.length) + 1;

      event.preventDefault();
      picked[person] = next;
      render(true);
      tiles[next - 1].focus();
    });
  }

  /* 支持 #style-3 直接定位风格（对应当前人物） */
  const hash = window.location.hash.match(/^#style-(\d+)$/);
  if (hash) {
    const index = Math.min(Math.max(parseInt(hash[1], 10), 1), tiles.length);
    picked[person] = index;
  }

  commit();
})();
