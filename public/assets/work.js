(() => {
  const one = (s, root = document) => root.querySelector(s);
  const cards = Array.from(document.querySelectorAll(".project"));
  const title = (c) => one("h3", c).textContent;
  const motion = () =>
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.body.classList.contains("motion-off");
  const tween = (node, frames, duration = 320) =>
    motion() &&
    node.animate(frames, { duration, easing: "cubic-bezier(.2,.8,.2,1)" });
  const storeKey = "studio.saved.v1";
  const saved = new Set();
  function sync() {
    try {
      const names = JSON.parse(localStorage.getItem(storeKey) || "[]");
      if (!Array.isArray(names)) return;
      saved.clear();
      cards.forEach((c) => {
        if (names.includes(title(c))) saved.add(title(c));
      });
    } catch {}
  }
  sync();
  const opener = document.createElement("button");
  opener.className = "work-search pill";
  opener.setAttribute("aria-label", "Search projects and saved items");
  opener.setAttribute("aria-haspopup", "dialog");
  opener.innerHTML =
    '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';
  if (one("#layout")) one("#layout").before(opener);
  else one("#orbit").append(opener);
  const panel = document.createElement("dialog");
  panel.id = "finder";
  panel.setAttribute("aria-label", "Find a project");
  panel.innerHTML =
    '<div class="find-row"><input autofocus type="search" aria-label="Search projects" placeholder="Search projects…"><button class="pill">Close</button></div><div class="find-tabs"><button aria-pressed="true">All work</button><button aria-pressed="false">Saved</button></div><div class="find-list"></div><button class="pill erase">Hold to clear saved projects</button><div class="notice" role="status"></div>';
  document.body.append(panel);
  const query = one("input", panel),
    list = one(".find-list", panel),
    tabs = [...panel.querySelectorAll(".find-tabs button")],
    erase = one(".erase", panel);
  let onlySaved = false;
  function hearts() {
    document.querySelectorAll(".save-work").forEach((b) => {
      const active = saved.has(b.dataset.name);
      b.setAttribute("aria-pressed", String(active));
      b.setAttribute("aria-label", "Save " + b.dataset.name);
      b.title = active ? "Remove from saved" : "Save on this device";
    });
    tabs[1].textContent = "Saved · " + saved.size;
    erase.hidden = !onlySaved || !saved.size;
  }
  function persist() {
    try {
      localStorage.setItem(storeKey, JSON.stringify([...saved]));
    } catch {
      one(".notice", panel).textContent = "Saved for this page only.";
    }
    hearts();
  }
  function heart(c) {
    const b = document.createElement("button");
    b.className = "save-work";
    b.dataset.name = title(c);
    b.innerHTML =
      '<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.6" d="M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z"/><path class="liquid" fill="#ef5473" d="M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z"/></svg>';
    return b;
  }
  cards.forEach((c) => {
    one(".project-links", c).append(heart(c));
    const img = one("img", c),
      wrap = img.parentElement;
    const ready = async () => {
      try {
        await img.decode();
      } catch {}
      wrap.classList.remove("loading-art");
    };
    if (!img.complete) {
      wrap.classList.add("loading-art");
      ready();
    }
    wrap.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || !motion() || one("#orbit:not(.grid)"))
        return;
      const v = Math.max(-7, Math.min(7, e.movementX * 0.45));
      img.style.rotate = "y " + v + "deg";
      clearTimeout(wrap.resetTilt);
      wrap.resetTilt = setTimeout(
        () => img.style.removeProperty("rotate"),
        110,
      );
    });
  });
  function render() {
    const term = query.value.trim().toLowerCase();
    list.replaceChildren();
    cards
      .filter(
        (c) =>
          (!onlySaved || saved.has(title(c))) &&
          one(".project-copy", c).textContent.toLowerCase().includes(term),
      )
      .forEach((c) => {
        const row = document.createElement("div"),
          btn = document.createElement("button");
        row.className = "find-row";
        btn.className = "find-open";
        btn.append(
          one("img", c).cloneNode(),
          document.createTextNode(title(c)),
        );
        btn.onclick = async () => {
          const image = one("img", c);
          btn.disabled = true;
          btn.setAttribute("aria-busy", "true");
          try {
            await image.decode();
          } catch {}
          if (!panel.open || !btn.isConnected) return;
          panel.close();
          one(".project-visual", c).click();
        };
        row.append(btn, heart(c));
        list.append(row);
      });
    if (!list.children.length)
      list.textContent = term
        ? "No matching projects."
        : "Tap a heart to save a project on this device.";
    hearts();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".save-work");
    if (!b) return;
    const name = b.dataset.name;
    if (saved.has(name)) saved.delete(name);
    else saved.add(name);
    persist();
    tween(b, [{ scale: 1 }, { scale: 1.22 }, { scale: 1 }]);
    if (panel.open && onlySaved) render();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === storeKey || !e.key) {
      sync();
      hearts();
      if (panel.open) render();
    }
  });
  hearts();
  const track = (host, i) => host.style.setProperty("--tab", i);
  tabs.forEach(
    (tab, i) =>
      (tab.onclick = () => {
        stop();
        onlySaved = !!i;
        tabs.forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
        track(tab.parentElement, i);
        render();
      }),
  );
  document
    .querySelectorAll("#switch button")
    .forEach((b, i) =>
      b.addEventListener("click", () => track(b.parentElement, i)),
    );
  opener.onclick = () => {
    query.value = "";
    panel.showModal();
    tabs[0].click();
    query.focus();
    const a = opener.getBoundingClientRect(),
      r = panel.getBoundingClientRect();
    panel.style.transformOrigin =
      a.x + a.width / 2 - r.x + "px " + (a.y + a.height / 2 - r.y) + "px";
    tween(
      panel,
      [
        { opacity: 0, transform: "scale(.12,.05)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      360,
    );
    tween(
      query,
      [
        { clipPath: "inset(0 94% 0 0 round 22px)" },
        { clipPath: "inset(0 0 0 0 round 22px)" },
      ],
      430,
    );
  };
  one("button", panel).onclick = () => panel.close();
  panel.onclick = (e) => {
    if (e.target === panel && !panel.matches(":hover")) panel.close();
  };
  query.oninput = render;
  query.onkeydown = (e) => {
    if (e.key === "Enter") one(".find-open", list)?.click();
  };
  let timer;
  function stop() {
    clearTimeout(timer);
    erase.classList.remove("holding");
  }
  function clear() {
    stop();
    saved.clear();
    persist();
    render();
    one(".notice", panel).textContent = "Saved projects cleared.";
  }
  erase.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    erase.setPointerCapture(e.pointerId);
    erase.classList.add("holding");
    timer = setTimeout(clear, 950);
  };
  erase.onpointermove = (e) => {
    const r = erase.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      stop();
  };
  erase.onpointerup = erase.onpointercancel = erase.onlostpointercapture = stop;
  erase.onclick = (e) => {
    if (!e.detail && confirm("Clear saved projects on this device?")) clear();
  };
  panel.onclose = () => {
    stop();
    one(".notice", panel).textContent = "";
  };
  window.addEventListener("blur", stop);
  one("#theme-toggle").addEventListener("click", (e) =>
    tween(
      e.currentTarget,
      [
        { scale: "1" },
        { scale: "1.18 .76" },
        { scale: ".94 1.08" },
        { scale: "1" },
      ],
      400,
    ),
  );
  document
    .querySelectorAll(".socials .pill,.studio-card .pill,.work-search")
    .forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        if (!motion() || e.pointerType !== "mouse") return;
        const r = b.getBoundingClientRect();
        b.style.translate =
          (e.clientX - r.left - r.width / 2) * 0.14 +
          "px " +
          (e.clientY - r.top - r.height / 2) * 0.18 +
          "px";
      });
      b.addEventListener("pointerleave", () =>
        b.style.removeProperty("translate"),
      );
    });
})();
