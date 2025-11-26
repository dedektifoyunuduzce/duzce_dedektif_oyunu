const form = document.getElementById("reservation-form");
const generatedMessageEl = document.getElementById("generated-message");
const whatsappLink = document.getElementById("whatsapp-link");
const howToPlayButton = document.getElementById("how-to-play-button");
const packagesButton = document.getElementById("packages-button");
const howToPlayModal = document.getElementById("how-to-play-modal");
const packagesModal = document.getElementById("packages-modal");
const customLocationGroup = document.getElementById("custom-location-group");
const customLocationInput = document.getElementById("custom-location");
const zoneSelect = document.getElementById("zone");
const themeSelect = document.getElementById("theme");
const timePickerButton = document.getElementById("time-picker-button");
const timeOptions = document.getElementById("time-options");
const selectedTimeDisplay = document.getElementById("selected-time-display");
const timeHiddenInput = document.getElementById("time");
const dateInput = document.getElementById("date");

const WHATSAPP_NUMBER = "905301317157"; // 0530 131 71 57 (ülke kodu ile)

function buildMessage(data, endTimeText) {
  return `Merhaba, Düzce Gerçek Hayat Dedektiflik Oyunu için rezervasyon yapmak istiyorum.

İsim: ${data.name}
Telefon: ${data.phone}

Tarih: ${data.date}
Başlangıç Saati: ${data.time}
Tahmini Bitiş Saati (3 saatlik oyun): ${endTimeText}
Katılımcı sayısı: ${data.players}
Bölge: ${data.zone}
Konsept / Tema: ${data.theme}

${data.customLocation ? `Seçilen Konum (Google Maps): ${data.customLocation}\n` : ""}

Ek Notlar / Özel İstekler:
${data.notes || "-"}

Müsaitlik durumunu ve toplam ücreti teyit edebilir misiniz?`;
}

function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(form);
  const data = {
    name: formData.get("name")?.toString().trim() || "",
    phone: formData.get("phone")?.toString().trim() || "",
    date: formData.get("date")?.toString() || "",
    time: formData.get("time")?.toString() || "",
    players: formData.get("players")?.toString() || "",
    zone: formData.get("zone")?.toString() || "",
    theme: formData.get("theme")?.toString() || "",
    customLocation: formData.get("customLocation")?.toString().trim() || "",
    notes: formData.get("notes")?.toString().trim() || "",
  };

  if (
    !data.name ||
    !data.phone ||
    !data.date ||
    !data.players ||
    !data.zone ||
    !data.theme
  ) {
    alert("Lütfen zorunlu alanları doldurunuz.");
    return;
  }

  // Tarih bugünden önce olamaz ve bugünden 2 ay sonrasını geçemez
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const maxDate = new Date(today);
  maxDate.setMonth(maxDate.getMonth() + 2);

  const selectedDate = data.date ? new Date(data.date + "T00:00:00") : null;
  if (!selectedDate || Number.isNaN(selectedDate.getTime())) {
    alert("Lütfen geçerli bir tarih seçiniz.");
    return;
  }

  if (selectedDate < today) {
    alert("Bugünden önceki tarihlere rezervasyon yapılamaz.");
    return;
  }

  if (selectedDate > maxDate) {
    alert("Sadece bugünden itibaren en fazla 2 ay sonrasına kadar rezervasyon yapabilirsiniz.");
    return;
  }

  if (!data.time) {
    alert("Lütfen başlangıç saatini seçiniz.");
    return;
  }

  // Saat 10:00 - 21:00 aralığında mı kontrol et (3 saatlik oyun, 24:00'ı geçmesin)
  const [hourStr, minuteStr] = data.time.split(":");
  const hour = Number(hourStr);
  const minute = Number(minuteStr);

  if (
    Number.isNaN(hour) ||
    Number.isNaN(minute) ||
    hour < 10 ||
    hour > 21
  ) {
    alert("Lütfen 10:00 ile 21:00 arasında bir başlangıç saati seçiniz. Oyun süresi 3 saattir.");
    return;
  }

  // Bitiş saati: başlangıç + 3 saat
  const endHour = (hour + 3) % 24;
  const endTimeText = `${String(endHour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

  const message = buildMessage(data, endTimeText);
  generatedMessageEl.value = message;

  const encoded = encodeURIComponent(message);
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  whatsappLink.href = waUrl;
}

function openModal(modal) {
  if (!modal) return;
  modal.classList.add("open");
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove("open");
}

function handlePackageClick(event) {
  const button = event.currentTarget;
  const zoneValue = button.getAttribute("data-zone");
  const themeValue = button.getAttribute("data-theme");
  const hasCustomLocation = button.getAttribute("data-custom-location") === "true";

  if (zoneSelect && zoneValue) {
    zoneSelect.value = zoneValue;
  }
  if (themeSelect && themeValue) {
    themeSelect.value = themeValue;
  }

  if (customLocationGroup) {
    if (hasCustomLocation) {
      customLocationGroup.classList.remove("hidden");
    } else {
      customLocationGroup.classList.add("hidden");
      if (customLocationInput) {
        customLocationInput.value = "";
      }
    }
  }

  closeModal(packagesModal);

  const reservationSection = document.getElementById("reservation");
  if (reservationSection) {
    reservationSection.scrollIntoView({ behavior: "smooth" });
  }
}

if (form) {
  form.addEventListener("submit", handleSubmit);
}

if (howToPlayButton && howToPlayModal) {
  howToPlayButton.addEventListener("click", () => openModal(howToPlayModal));
}

if (packagesButton && packagesModal) {
  packagesButton.addEventListener("click", () => openModal(packagesModal));
}

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const modal = btn.closest(".modal");
    if (modal) {
      closeModal(modal);
    }
  });
});

document.querySelectorAll(".package-button").forEach((btn) => {
  btn.addEventListener("click", handlePackageClick);
});

if (timePickerButton && timeOptions && timeHiddenInput && selectedTimeDisplay) {
  timePickerButton.addEventListener("click", () => {
    timeOptions.classList.toggle("hidden");
  });

  timeOptions.querySelectorAll(".time-option-button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const time = btn.getAttribute("data-time");
      if (!time) return;

      // Seçilen butonu vurgula
      timeOptions.querySelectorAll(".time-option-button").forEach((b) => {
        b.classList.remove("active");
      });
      btn.classList.add("active");

      // Hidden input'a yaz
      timeHiddenInput.value = time;

      // Bitiş saati (3 saat sonrası) hesapla
      const [hStr, mStr] = time.split(":");
      const h = Number(hStr);
      const m = Number(mStr);
      const endHour = (h + 3) % 24;
      const endTimeText = `${String(endHour).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

      selectedTimeDisplay.textContent = `Seçilen saat: ${time} - ${endTimeText}`;

      // Listeyi kapat
      timeOptions.classList.add("hidden");
    });
  });
}

// Tarih alanı için min (bugün) ve max (bugünden 2 ay sonrası) ayarları
if (dateInput) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const maxDate = new Date(today);
  maxDate.setMonth(maxDate.getMonth() + 2);

  const toInputValue = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;

  dateInput.min = toInputValue(today);
  dateInput.max = toInputValue(maxDate);
}



