
// ==========================================
// HAQU - HIMMAH QUR'ANI
// Quran data: AlQuran Cloud API
// Tafsir data: spa5k/tafsir_api
// ==========================================

const API = "https://api.alquran.cloud/v1";
const TAFSIR_API =
  "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1.2.3/tafsir";

const state = {
  surahs: [],
  selectedSurah: 1,
  currentAyah: 1,
  fontSize: 28,
  ayahs: [],
  translations: []
};

const $ = (id) => document.getElementById(id);

const surahListEl = $("surah-list");
const searchInputEl = $("surah-search");
const ayahJumpSelectEl = $("ayah-jump-select");

// Daftar enam kitab tafsir berbahasa Arab
const tafsirEditions = {
  "ar-tafsir-ibn-kathir": "تفسير ابن كثير",
  "ar-tafsir-al-tabari": "تفسير الطبري",
  "ar-tafseer-al-qurtubi": "تفسير القرطبي",
  "ar-tafsir-al-baghawi": "تفسير البغوي",
  "ar-tafseer-al-saddi": "تفسير السعدي",
  "ar-tafsir-al-jalalayn": "تفسير الجلالين"
};

let tafsirRequestNumber = 0;

// Mengambil data Quran
async function fetchAPI(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Gagal mengambil data: ${response.status}`);
  }

  const result = await response.json();

  if (result.code !== 200) {
    throw new Error(result.status || "API tidak memberikan data");
  }

  return result.data;
}

// Mengambil teks tafsir
async function loadTafsir() {
  const select = $("tafsir-select");
  const title = $("tafsir-book-title");
  const text = $("tafsir-text");

  if (!select || !title || !text) return;

  const edition = select.value;
  const bookName =
    tafsirEditions[edition] || select.options[select.selectedIndex].text;

  title.textContent = bookName;
  text.textContent = "جاري تحميل التفسير...";

  const requestNumber = ++tafsirRequestNumber;

  try {
    const url =
      `${TAFSIR_API}/${edition}/${state.selectedSurah}/${state.currentAyah}.json`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Tafsir tidak tersedia untuk ayat ini.");
    }

    const result = await response.json();

    if (requestNumber !== tafsirRequestNumber) return;

    if (!result.text) {
      throw new Error("Teks tafsir belum tersedia.");
    }

    text.textContent = result.text;
  } catch (error) {
    if (requestNumber !== tafsirRequestNumber) return;

    text.textContent =
      "عذراً، لم يتوفر نص التفسير لهذه الآية حالياً.";

    console.error("Tafsir error:", error);
  }
}

// Memuat seluruh 114 surah
async function loadSurahs() {
  surahListEl.innerHTML =
    '<p class="text-xs text-stone-500">Memuat daftar surah...</p>';

  try {
    state.surahs = await fetchAPI(`${API}/surah`);
    renderSurahList();
    await loadSurah(1);
  } catch (error) {
    surahListEl.innerHTML =
      '<p class="text-xs text-red-600">Gagal memuat surah. Periksa koneksi internet.</p>';
    console.error(error);
  }
}

// Menampilkan daftar surah
function renderSurahList(filterText = "") {
  surahListEl.innerHTML = "";

  const keyword = filterText.trim().toLowerCase();

  const filtered = state.surahs.filter((surah) =>
    surah.englishName.toLowerCase().includes(keyword) ||
    surah.name.includes(filterText.trim()) ||
    String(surah.number).includes(keyword) ||
    surah.englishNameTranslation.toLowerCase().includes(keyword)
  );

  filtered.forEach((surah) => {
    const active = surah.number === state.selectedSurah;
    const button = document.createElement("button");

    button.className =
      `w-full flex items-center justify-between p-3 rounded-xl border text-right transition ${
        active
          ? "bg-[#e9f0ec] border-[#2d6a4f]/40 shadow-sm"
          : "bg-white hover:bg-[#f4f1ea] border-[#ece7dc]"
      }`;

    const left = document.createElement("div");
    left.className = "flex items-center gap-3";

    const number = document.createElement("span");
    number.className =
      `w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${
        active
          ? "bg-[#183a2d] text-white"
          : "bg-[#f2efe8] text-stone-600"
      }`;
    number.textContent = surah.number;

    const info = document.createElement("div");

    const name = document.createElement("p");
    name.className =
      `font-bold text-xs ${active ? "text-[#183a2d]" : "text-stone-700"}`;
    name.textContent = surah.name;

    const detail = document.createElement("p");
    detail.className = "text-[10px] text-stone-400 mt-0.5";
    detail.textContent =
      `${surah.englishName} · ${surah.numberOfAyahs} ayat`;

    info.append(name, detail);
    left.append(number, info);
    button.append(left);

    button.addEventListener("click", () => {
      loadSurah(surah.number);
    });

    surahListEl.appendChild(button);
  });

  if (filtered.length === 0) {
    surahListEl.innerHTML =
      '<p class="text-xs text-stone-500">Surah tidak ditemukan.</p>';
  }
}

// Memuat satu surah: Arab + terjemahan Indonesia
async function loadSurah(surahNumber) {
  state.selectedSurah = surahNumber;
  state.currentAyah = 1;

  $("ayah-main-text").textContent = "Memuat ayat...";
  $("ayah-translation").textContent = "Memuat terjemahan...";

  try {
    const editions = await fetchAPI(
      `${API}/surah/${surahNumber}/editions/quran-uthmani,id.indonesian`
    );

    const arabicData = editions[0];
    const translationData = editions[1];

    state.ayahs = arabicData.ayahs;
    state.translations = translationData.ayahs;

    renderSurahList(searchInputEl.value);
    updateSurahBanner();
    renderAyah();
  } catch (error) {
    $("ayah-main-text").textContent =
      "Gagal memuat ayat. Silakan coba kembali.";
    $("ayah-translation").textContent =
      "Terjemahan belum dapat dimuat.";

    console.error(error);
  }
}

// Informasi surah pada banner
function updateSurahBanner() {
  const surah = state.surahs.find(
    (item) => item.number === state.selectedSurah
  );

  if (!surah) return;

  $("banner-surah-name").textContent = surah.name;

  $("banner-surah-meta").textContent =
    `Surah ${surah.number} · ${surah.numberOfAyahs} ayat · ${surah.revelationType}`;
}

// Menampilkan ayat yang dipilih
function renderAyah() {
  const index = state.currentAyah - 1;

  const ayah = state.ayahs[index];
  const translation = state.translations[index];

  if (!ayah || !translation) return;

  $("ayah-main-text").textContent = ayah.text;
  $("ayah-main-text").style.fontSize = `${state.fontSize}px`;

  $("ayah-sub-text").textContent =
    `Nomor ayat ${state.currentAyah}`;

  $("ayah-translation").textContent = translation.text;

  $("ayah-badge-num").textContent = state.currentAyah;
  $("ayah-badge-label").textContent =
    `Ayat ${state.currentAyah}`;

  // Pilihan nomor ayat
  ayahJumpSelectEl.innerHTML = "";

  state.ayahs.forEach((item, index) => {
    const option = document.createElement("option");
    option.value = index + 1;
    option.textContent = index + 1;

    if (index + 1 === state.currentAyah) {
      option.selected = true;
    }

    ayahJumpSelectEl.appendChild(option);
  });

  $("prev-ayah").disabled = state.currentAyah <= 1;
  $("next-ayah").disabled =
    state.currentAyah >= state.ayahs.length;

  // Muat tafsir sesuai ayat yang sedang dibuka
  loadTafsir();
}

// Pencarian surah
searchInputEl.addEventListener("input", (event) => {
  renderSurahList(event.target.value);
});

// Pindah ke ayat sebelumnya
$("prev-ayah").addEventListener("click", () => {
  if (state.currentAyah > 1) {
    state.currentAyah--;
    renderAyah();
  }
});

// Pindah ke ayat berikutnya
$("next-ayah").addEventListener("click", () => {
  if (state.currentAyah < state.ayahs.length) {
    state.currentAyah++;
    renderAyah();
  }
});

// Lompat ke nomor ayat
ayahJumpSelectEl.addEventListener("change", (event) => {
  state.currentAyah = Number(event.target.value);
  renderAyah();
});

// Memperbesar tulisan Arab
$("font-inc").addEventListener("click", () => {
  state.fontSize = Math.min(50, state.fontSize + 2);
  $("font-size-val").textContent = state.fontSize;
  $("ayah-main-text").style.fontSize = `${state.fontSize}px`;
});

// Memperkecil tulisan Arab
$("font-dec").addEventListener("click", () => {
  state.fontSize = Math.max(20, state.fontSize - 2);
  $("font-size-val").textContent = state.fontSize;
  $("ayah-main-text").style.fontSize = `${state.fontSize}px`;
});

// Pilihan kitab tafsir
$("tafsir-select").addEventListener("change", () => {
  loadTafsir();
});

// Toggle panduan tajwid
$("tajweed-toggle").addEventListener("change", (event) => {
  $("tajweed-list").style.opacity =
    event.target.checked ? "1" : "0.35";
});

// Pilihan qiraat
$("riwayah-select").addEventListener("change", (event) => {
  console.info(
    "Pilihan riwayat:", event.target.value,
    "- teks API yang ditampilkan masih edisi Utsmani."
  );
});

// ==========================================
// HAQU - MODE BACA MUSHAF
// ==========================================

let mushafCurrentPage = 1;

async function loadMushafPage(page = 1) {
  const container = $("mushaf-content");

  container.innerHTML = `
    <p class="text-stone-400">Memuat halaman mushaf...</p>
  `;

  try {
    const response = await fetch(
      `https://ummahapi.com/api/quran/page/${page}`
    );

    const result = await response.json();

    if (!result.success) {
      throw new Error("Data mushaf gagal dimuat.");
    }

    console.log("Data Mushaf:", result.data);
    console.log(
  "Penanda akhir ayat:",
  result.data.words.filter(word => word.char_type_name === "end")
);

    mushafCurrentPage = page;

    $("mushaf-page-number").textContent =
      `Halaman ${page} / 604`;

    $("mushaf-page-input").value = page;

    const lines = {};

result.data.words.forEach(word => {
  if (!lines[word.line_number]) {
    lines[word.line_number] = [];
  }

  let text = word.text_uthmani_tajweed
    .replace(/<rule class=([a-zA-Z0-9_-]+)>/g, '<span class="$1">')
    .replace(/<\/rule>/g, '</span>');

 if (word.char_type_name === "end") {
  text = `<span class="ayah-number">${word.text_uthmani}</span>`;
}

  lines[word.line_number].push(text);
});

container.innerHTML = Object.keys(lines)
  .sort((a, b) => Number(a) - Number(b))
  .map(line => `
    <div class="text-right mb-5 leading-loose"
      style="font-family: 'Amiri', serif; font-size: 28px; line-height: 2.2;">
      ${lines[line].join(" ")}
    </div>
  `).join("");

  } catch (error) {
    container.innerHTML = `
      <p class="text-red-600">
        Gagal memuat mushaf. Silakan coba lagi.
      </p>
    `;

    console.error(error);
  }
}

// Navigasi halaman mushaf
$("mushaf-prev").addEventListener("click", () => {
  if (mushafCurrentPage > 1) {
    loadMushafPage(mushafCurrentPage - 1);
  }
});

$("mushaf-next").addEventListener("click", () => {
  if (mushafCurrentPage < 604) {
    loadMushafPage(mushafCurrentPage + 1);
  }
});

// Membuka halaman tertentu
$("mushaf-go").addEventListener("click", () => {
  const page = Number($("mushaf-page-input").value);

  if (page >= 1 && page <= 604) {
    loadMushafPage(page);
  }
});

// Mengganti mode membaca
$("mode-mushaf").addEventListener("click", () => {
  $("mushaf-mode").classList.remove("hidden");

  $("mode-mushaf").classList.add(
    "bg-[#183a2d]", "text-white"
  );

  $("mode-ayat").classList.remove(
    "bg-[#183a2d]", "text-white"
  );

  loadMushafPage(mushafCurrentPage);
});

$("mode-ayat").addEventListener("click", () => {
  $("mushaf-mode").classList.add("hidden");

  $("mode-ayat").classList.add(
    "bg-[#183a2d]", "text-white"
  );

  $("mode-mushaf").classList.remove(
    "bg-[#183a2d]", "text-white"
  );
});
// Jalankan aplikasi
loadSurahs();
