import "./style.css";
import {
  calculateIvRates,
  calculateLiquidDose,
  calculateWeightDose,
  type IoEntry,
  summarizeIo,
} from "./domain/clinicalCalc";
import { LAB_VALUES, VITAL_RANGES } from "./domain/labReference";

const IO_KEY = "nursepocket_io_v1";
let ioEntries: IoEntry[] = JSON.parse(localStorage.getItem(IO_KEY) || "[]");
let wakeLock: WakeLockSentinel | null = null;

function saveIo(): void {
  localStorage.setItem(IO_KEY, JSON.stringify(ioEntries));
  renderIo();
}

function renderIo(): void {
  const summaryEl = document.querySelector<HTMLDivElement>("#io-summary");
  const listEl = document.querySelector<HTMLUListElement>("#io-list");
  const s = summarizeIo(ioEntries);

  if (summaryEl) {
    summaryEl.innerHTML = `Intake: <strong>+${s.totalIntakeMl} mL</strong> &nbsp;|&nbsp; Output: <strong>-${s.totalOutputMl} mL</strong> &nbsp;|&nbsp; Net: <strong>${s.netBalanceMl >= 0 ? "+" : ""}${s.netBalanceMl} mL</strong>`;
  }

  if (!listEl) return;
  listEl.innerHTML = ioEntries
    .map(
      (e) => `
      <li>
        <span>${e.type === "intake" ? "➕" : "➖"} <strong>${e.ml} mL</strong> — ${e.label} (${e.time})</span>
        <button type="button" data-del="${e.id}" style="min-height:34px; padding:0.2rem 0.5rem;">✕</button>
      </li>
    `
    )
    .join("");

  listEl.querySelectorAll<HTMLButtonElement>("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ioEntries = ioEntries.filter((x) => x.id !== btn.dataset.del);
      saveIo();
    });
  });
}

function renderLabs(filterText: string = ""): void {
  const container = document.querySelector<HTMLDivElement>("#labs-container");
  if (!container) return;
  const q = filterText.trim().toLowerCase();
  const filtered = LAB_VALUES.filter(
    (l) =>
      !q ||
      l.test.toLowerCase().includes(q) ||
      l.panel.toLowerCase().includes(q) ||
      l.clinicalNote.toLowerCase().includes(q)
  );

  container.innerHTML = filtered
    .map(
      (l) => `
      <div class="lab-card">
        <div style="display:flex; justify-content:space-between; gap:0.5rem;">
          <strong>${l.test}</strong>
          <span style="font-size:0.78rem; color:var(--text-muted);">${l.panel}</span>
        </div>
        <div style="margin-top:0.25rem; font-size:0.9rem;">Normal: <strong>${l.normalRange}</strong></div>
        <div class="crit-badge">Critical: ${l.criticalAlert}</div>
        <p style="margin:0.35rem 0 0; font-size:0.83rem; color:var(--text-muted);">${l.clinicalNote}</p>
      </div>
    `
    )
    .join("");
}

function renderVitals(): void {
  const container = document.querySelector<HTMLDivElement>("#vitals-container");
  if (!container) return;
  container.innerHTML = VITAL_RANGES.map(
    (v) => `
    <div class="lab-card">
      <strong>${v.vital}</strong>
      <div style="margin-top:0.25rem; font-size:0.9rem;">Adult Normal: <strong>${v.normalAdult}</strong></div>
      <div class="crit-badge">Call Provider / Red Flag: ${v.homeHealthRedFlag}</div>
    </div>
  `
  ).join("");
}

function initCalculators(): void {
  const updateDose = (): void => {
    const d = Number(document.querySelector<HTMLInputElement>("#dose-desired")?.value || 0);
    const h = Number(document.querySelector<HTMLInputElement>("#dose-have")?.value || 0);
    const v = Number(document.querySelector<HTMLInputElement>("#dose-vol")?.value || 0);
    const res = document.querySelector<HTMLDivElement>("#dose-result");
    if (res) res.innerHTML = `Administer: <strong>${calculateLiquidDose(d, h, v)} mL (or tabs)</strong>`;
  };
  ["#dose-desired", "#dose-have", "#dose-vol"].forEach((id) =>
    document.querySelector(id)?.addEventListener("input", updateDose)
  );

  const updateWt = (): void => {
    const val = Number(document.querySelector<HTMLInputElement>("#wt-val")?.value || 0);
    const unit = (document.querySelector<HTMLSelectElement>("#wt-unit")?.value as "lbs" | "kg") || "lbs";
    const mgkg = Number(document.querySelector<HTMLInputElement>("#wt-mgkg")?.value || 0);
    const out = calculateWeightDose(val, unit, mgkg);
    const res = document.querySelector<HTMLDivElement>("#wt-result");
    if (res) res.innerHTML = `Weight: <strong>${out.weightKg} kg</strong> &nbsp;|&nbsp; Total Dose: <strong>${out.totalMg} mg</strong>`;
  };
  ["#wt-val", "#wt-unit", "#wt-mgkg"].forEach((id) =>
    document.querySelector(id)?.addEventListener("input", updateWt)
  );

  const updateIv = (): void => {
    const vol = Number(document.querySelector<HTMLInputElement>("#iv-vol")?.value || 0);
    const min = Number(document.querySelector<HTMLInputElement>("#iv-min")?.value || 0);
    const fac = Number(document.querySelector<HTMLSelectElement>("#iv-factor")?.value || 20);
    const out = calculateIvRates(vol, min, fac);
    const res = document.querySelector<HTMLDivElement>("#iv-result");
    if (res) res.innerHTML = `Gravity: <strong>${out.gttPerMin} gtt/min</strong> &nbsp;|&nbsp; Pump: <strong>${out.mlPerHour} mL/hr</strong>`;
  };
  ["#iv-vol", "#iv-min", "#iv-factor"].forEach((id) =>
    document.querySelector(id)?.addEventListener("input", updateIv)
  );

  document.querySelectorAll<HTMLButtonElement>(".io-quick").forEach((btn) => {
    btn.addEventListener("click", () => {
      ioEntries.unshift({
        id: crypto.randomUUID(),
        type: (btn.dataset.type as "intake" | "output") || "intake",
        label: btn.dataset.label || "Quick Entry",
        ml: Number(btn.dataset.ml || 0),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
      saveIo();
    });
  });

  document.querySelector<HTMLFormElement>("#io-custom-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const type = (document.querySelector<HTMLSelectElement>("#io-type")?.value as "intake" | "output") || "intake";
    const mlInput = document.querySelector<HTMLInputElement>("#io-ml");
    const ml = Number(mlInput?.value || 0);
    if (ml <= 0) return;
    ioEntries.unshift({
      id: crypto.randomUUID(),
      type,
      label: type === "intake" ? "Custom Intake" : "Custom Output",
      ml,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    });
    if (mlInput) mlInput.value = "";
    saveIo();
  });

  document.querySelector<HTMLButtonElement>("#io-wipe-btn")?.addEventListener("click", () => {
    ioEntries = [];
    saveIo();
  });
}

function initApp(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>(".tab-btn");
  const views: Record<string, HTMLElement | null> = {
    calc: document.querySelector("#calc-view"),
    labs: document.querySelector("#labs-view"),
    vitals: document.querySelector("#vitals-view"),
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab || "calc";
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      Object.entries(views).forEach(([k, el]) => el?.classList.toggle("hidden", k !== target));
    });
  });

  const wakeBtn = document.querySelector<HTMLButtonElement>("#wake-lock-btn");
  wakeBtn?.addEventListener("click", async () => {
    if (!("wakeLock" in navigator)) return;
    if (wakeLock) {
      await wakeLock.release();
      wakeLock = null;
      wakeBtn.textContent = "☀️ Keep Screen Awake: OFF";
    } else {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeBtn.textContent = "☀️ Keep Screen Awake: ON";
    }
  });

  document.querySelector<HTMLInputElement>("#lab-search")?.addEventListener("input", (e) => {
    renderLabs((e.target as HTMLInputElement).value);
  });

  initCalculators();
  renderIo();
  renderLabs();
  renderVitals();
}

initApp();

