const surahs = [
  { id: 1, name: "سورة الفاتحة", ayahs: 7 },
  { id: 2, name: "سورة البقرة", ayahs: 286 },
  { id: 3, name: "سورة آل عمران", ayahs: 200 },
  { id: 4, name: "سورة النساء", ayahs: 176 },
  { id: 5, name: "سورة المائدة", ayahs: 120 },
  { id: 6, name: "سورة الأنعام", ayahs: 165 },
  { id: 7, name: "سورة الأعراف", ayahs: 206 },
  { id: 8, name: "سورة الأنفال", ayahs: 75 },
  { id: 9, name: "سورة التوبة", ayahs: 129 },
  { id: 10, name: "سورة يونس", ayahs: 109 }
];

let state = {
  selectedSurah: surahs[0],
  currentAyah: 1,
  fontSize: 28,
  riwayah: "قالون عن نافع",
  tafsirBook: "تفسير ابن كثير"
};

const surahListEl = document.getElementById("surah-list");
const searchInputEl = document.getElementById("surah-search");
const ayahJumpSelectEl = document.getElementById("ayah-jump-select");

function renderSurahList(filterText = "") {
  surahListEl.innerHTML = "";
  const filtered = surahs.filter(s => s.name.includes(filterText.trim()));

  filtered.forEach(surah => {
    const isActive = surah.id === state.selectedSurah.id;
    const btn = document.createElement("button");
    btn.className = `w-full flex items-center justify-between p-3 rounded-xl border text-right transition ${
      isActive
        ? "bg-[#e9f0ec] border-[#2d6a4f]/40 shadow-xs"
        : "bg-white hover:bg-[#f4f1ea] border-[#ece7dc]"
    }`;

    btn.innerHTML = `
      <div class="flex items-center gap-3">
        <span class="w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${
          isActive ? "bg-[#183a2d] text-white" : "bg-[#f2efe8] text-stone-600"
        }">${surah.id}</span>
        <div>
          <p class="font-bold text-xs ${isActive ? "text-[#183a2d]" : "text-stone-700"}">${surah.name}</p>
          <p class="text-[10px] text-stone-400 mt-0.5">${surah.ayahs} آيات · فهرس توضيحي</p>
        </div>
      </div>
      <span class="text-stone-400 text-xs">‹</span>
    `;

    btn.onclick = () => {
      state.selectedSurah = surah;
      state.currentAyah = 1;
      updateUI();
    };

    surahListEl.appendChild(btn);
  });
}

function updateUI() {
  renderSurahList(searchInputEl.value);

  // Update Banner
  document.getElementById("banner-surah-name").textContent = state.selectedSurah.name;
  document.getElementById("banner-surah-meta").textContent =
    `السورة ${state.selectedSurah.id} · ${state.selectedSurah.ayahs} آيات · عرض تجريبي`;

  // Update Ayah Header & Placeholder Content
  document.getElementById("ayah-badge-num").textContent = state.currentAyah;
  document.getElementById("ayah-badge-label").textContent = `الآية ${state.currentAyah}`;
  document.getElementById("ayah-sub-text").textContent =
    `يُعرض هنا النصّ العربي بعد ربط مصدر المصحف والتحقّق من رواية ${state.riwayah}.`;

  // Update Jump Dropdown
  ayahJumpSelectEl.innerHTML = "";
  for (let i = 1; i <= state.selectedSurah.ayahs; i++) {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = i;
    if (i === state.currentAyah) opt.selected = true;
    ayahJumpSelectEl.appendChild(opt);
  }

  // Update Prev/Next Buttons
  document.getElementById("prev-ayah").disabled = state.currentAyah <= 1;
  document.getElementById("next-ayah").disabled = state.currentAyah >= state.selectedSurah.ayahs;
}

// Event Listeners
searchInputEl.addEventListener("input", (e) => renderSurahList(e.target.value));

document.getElementById("riwayah-select").addEventListener("change", (e) => {
  state.riwayah = e.target.value;
  updateUI();
});

document.getElementById("tafsir-select").addEventListener("change", (e) => {
  state.tafsirBook = e.target.value;
  document.getElementById("tafsir-book-title").textContent = state.tafsirBook;
});

document.getElementById("font-inc").addEventListener("click", () => {
  state.fontSize = Math.min(44, state.fontSize + 2);
  document.getElementById("ayah-main-text").style.fontSize = `${state.fontSize}px`;
  document.getElementById("font-size-val").textContent = state.fontSize;
});

document.getElementById("font-dec").addEventListener("click", () => {
  state.fontSize = Math.max(20, state.fontSize - 2);
  document.getElementById("ayah-main-text").style.fontSize = `${state.fontSize}px`;
  document.getElementById("font-size-val").textContent = state.fontSize;
});

document.getElementById("prev-ayah").addEventListener("click", () => {
  if (state.currentAyah > 1) {
    state.currentAyah--;
    updateUI();
  }
});

document.getElementById("next-ayah").addEventListener("click", () => {
  if (state.currentAyah < state.selectedSurah.ayahs) {
    state.currentAyah++;
    updateUI();
  }
});

ayahJumpSelectEl.addEventListener("change", (e) => {
  state.currentAyah = parseInt(e.target.value, 10);
  updateUI();
});

document.getElementById("tajweed-toggle").addEventListener("change", (e) => {
  const list = document.getElementById("tajweed-list");
  list.style.opacity = e.target.checked ? "1" : "0.35";
});

// Initialize
updateUI();
