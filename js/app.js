(() => {
  const PRESETS = {
    orders: { id: 101, customerName: "Alex Rivera", email: "alex@example.com", amount: 49.99, status: "paid", isVip: true },
    users: { id: 1, name: "Charan P.", email: "charan@example.com", role: "admin", active: true, createdAt: "2026-12-11T10:00:00Z" },
    metrics: { eventId: "ev_01", route: "/checkout", latencyMs: 142, status: "ok", cached: false },
  };

  const jsonInput = document.getElementById("jsonInput");
  const jsonErr = document.getElementById("jsonErr");
  const rCount = document.getElementById("rCount");
  const rDelay = document.getElementById("rDelay");
  const rFail = document.getElementById("rFail");
  const vCount = document.getElementById("vCount");
  const vDelay = document.getElementById("vDelay");
  const vFail = document.getElementById("vFail");
  const chkEmpty = document.getElementById("chkEmpty");

  const endpointUrl = document.getElementById("endpointUrl");
  const btnCopyUrl = document.getElementById("btnCopyUrl");
  const btnFire = document.getElementById("btnFire");
  const respStatus = document.getElementById("respStatus");
  const respTime = document.getElementById("respTime");
  const respBody = document.getElementById("respBody");
  const tsOut = document.getElementById("tsOut");
  const btnCopyTs = document.getElementById("btnCopyTs");

  const pricingModal = document.getElementById("pricingModal");
  const btnPricing = document.getElementById("btnPricing");
  const btnCloseModal = document.getElementById("btnCloseModal");
  const btnWaitlist = document.getElementById("btnWaitlist");
  const waitlistMsg = document.getElementById("waitlistMsg");

  function updateEndpoint() {
    vCount.textContent = rCount.value;
    vDelay.textContent = rDelay.value;
    vFail.textContent = rFail.value;

    let parsed;
    try {
      parsed = JSON.parse(jsonInput.value);
      jsonErr.classList.add("hidden");
    } catch (e) {
      jsonErr.textContent = `Invalid JSON: ${e.message}`;
      jsonErr.classList.remove("hidden");
      return;
    }

    tsOut.textContent = window.TwinGen.toTsInterface(parsed, "MockItem");

    const base = window.location.origin;
    const url = new URL("/api/twin", base);
    url.searchParams.set("count", rCount.value);
    url.searchParams.set("delay", rDelay.value);
    url.searchParams.set("failRate", (Number(rFail.value) / 100).toFixed(2));
    if (chkEmpty.checked) url.searchParams.set("empty", "1");
    url.searchParams.set("data", window.TwinGen.encodeB64Url(parsed));
    endpointUrl.value = url.toString();
  }

  [jsonInput, rCount, rDelay, rFail, chkEmpty].forEach((el) => {
    el.addEventListener("input", updateEndpoint);
    el.addEventListener("change", updateEndpoint);
  });

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.onclick = () => {
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      jsonInput.value = JSON.stringify(p, null, 2);
      updateEndpoint();
    };
  });

  btnFire.onclick = async () => {
    updateEndpoint();
    if (!jsonErr.classList.contains("hidden")) return;
    btnFire.disabled = true;
    btnFire.textContent = "Firing...";
    respStatus.className = "status-pill";
    respStatus.textContent = "Requesting...";
    const t0 = performance.now();

    try {
      const resp = await fetch(endpointUrl.value);
      const elapsed = Math.round(performance.now() - t0);
      const body = await resp.json();
      respStatus.textContent = `HTTP ${resp.status} ${resp.ok ? "OK" : "CHAOS ERROR"}`;
      respStatus.className = `status-pill ${resp.ok ? "ok" : "err"}`;
      respTime.textContent = `${elapsed}ms`;
      respBody.textContent = JSON.stringify(body, null, 2);
    } catch (err) {
      respStatus.textContent = "Network / Local Static Mode";
      respStatus.className = "status-pill err";
      respBody.textContent = `Error: ${err.message}\n(Deploy on Vercel or run 'vercel dev' for /api/twin)`;
    } finally {
      btnFire.disabled = false;
      btnFire.textContent = "Fire Request ⚡";
    }
  };

  btnCopyUrl.onclick = async () => {
    await navigator.clipboard.writeText(endpointUrl.value).catch(() => {});
    btnCopyUrl.textContent = "Copied ✓";
    setTimeout(() => (btnCopyUrl.textContent = "Copy URL"), 1500);
  };

  btnCopyTs.onclick = async () => {
    await navigator.clipboard.writeText(tsOut.textContent).catch(() => {});
    btnCopyTs.textContent = "Copied ✓";
    setTimeout(() => (btnCopyTs.textContent = "Copy TS"), 1500);
  };

  btnPricing.onclick = () => pricingModal.classList.remove("hidden");
  btnCloseModal.onclick = () => pricingModal.classList.add("hidden");
  pricingModal.onclick = (e) => { if (e.target === pricingModal) pricingModal.classList.add("hidden"); };
  btnWaitlist.onclick = () => { waitlistMsg.textContent = "✓ Added to Team Chaos Pro waitlist!"; };

  updateEndpoint();
})();
