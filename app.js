const prizes = [
  { id: "redline", name: "AK-47 | Redline", rarity: "محدود" },
  { id: "asiimov", name: "AWP | Asiimov", rarity: "محرمانه" },
  { id: "neon", name: "M4A1-S | Printstream", rarity: "محرمانه" },
  { id: "knife", name: "★ Karambit | Doppler", rarity: "فوق‌العاده نادر" },
  { id: "dragon", name: "AWP | Dragon Lore", rarity: "افسانه‌ای" },
  { id: "vulcan", name: "AK-47 | Vulcan", rarity: "محرمانه" },
  { id: "fade", name: "★ Butterfly Knife | Fade", rarity: "فوق‌العاده نادر" },
  { id: "neonrider", name: "AK-47 | Neon Rider", rarity: "محرمانه" }
];

const wheel = document.getElementById("wheel");
const spinBtn = document.getElementById("spinBtn");
const form = document.getElementById("claimForm");
const sendBtn = document.getElementById("sendBtn");
const statusBox = document.getElementById("status");
const roundEl = document.getElementById("round");
const lastPick = document.getElementById("lastPick");
const consent = document.getElementById("consent");

let spinning = false;
let selectedPrize = null;
let rotation = 0;
let round = 1;

consent.addEventListener("change", () => {
  sendBtn.disabled = !consent.checked;
});

function secureIndex(max) {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % max;
}

spinBtn.addEventListener("click", () => {
  if (spinning) return;
  spinning = true;
  selectedPrize = null;
  spinBtn.disabled = true;
  statusBox.textContent = "";
  statusBox.className = "";
  const index = secureIndex(prizes.length);
  const segment = 360 / prizes.length;
  const target = 360 - (index * segment + segment / 2);
  rotation += 360 * 6 + ((target - (rotation % 360) + 360) % 360);
  wheel.style.transform = `rotate(${rotation}deg)`;
  window.setTimeout(() => {
    selectedPrize = prizes[index];
    spinning = false;
    spinBtn.disabled = false;
    spinBtn.querySelector("span").textContent = "چرخاندن دوباره";
    round += 1;
    roundEl.textContent = "#" + String(round).padStart(2, "0");
    lastPick.textContent = selectedPrize.name;
    statusBox.className = "success";
    statusBox.textContent = `نتیجه نمایشی: ${selectedPrize.name} (${selectedPrize.rarity})`;
  }, 5100);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!selectedPrize) {
    statusBox.className = "error";
    statusBox.textContent = "ابتدا گردونه را بچرخان.";
    return;
  }
  sendBtn.disabled = true;
  const previous = sendBtn.innerHTML;
  sendBtn.textContent = "در حال ارسال...";
  statusBox.className = "";
  statusBox.textContent = "";
  try {
    const response = await fetch("api/spin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        firstName: document.getElementById("firstName").value,
        lastName: document.getElementById("lastName").value,
        email: document.getElementById("email").value,
        consent: consent.checked
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "خطا در ارسال اطلاعات");
    statusBox.className = "success";
    statusBox.textContent = `نتیجه برای پشتیبانی ارسال شد: ${data.prize?.name || selectedPrize.name}`;
    form.reset();
    consent.dispatchEvent(new Event("change"));
  } catch (error) {
    statusBox.className = "error";
    statusBox.textContent = error.message === "Failed to fetch"
      ? "نتیجه روی همین صفحه ماند. ارسال به بله فقط وقتی کار می‌کند که سرور Node روشن باشد؛ گیتهاب Pages این بخش را اجرا نمی‌کند."
      : (error.message || "خطای ارتباط با سرور");
  } finally {
    sendBtn.innerHTML = previous;
    sendBtn.disabled = !consent.checked;
  }
});
