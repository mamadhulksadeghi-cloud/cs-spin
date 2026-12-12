const prizes = [
  { id: "redline", name: "AK-47 | Redline" },
  { id: "asiimov", name: "AWP | Asiimov" },
  { id: "neon", name: "M4A1-S | Printstream" },
  { id: "knife", name: "★ Karambit | Doppler" },
  { id: "dragon", name: "AWP | Dragon Lore" },
  { id: "vulcan", name: "AK-47 | Vulcan" },
  { id: "fade", name: "★ Butterfly Knife | Fade" },
  { id: "neonrider", name: "AK-47 | Neon Rider" }
];
const wheel = document.getElementById("wheel");
const spinBtn = document.getElementById("spinBtn");
const form = document.getElementById("claimForm");
const sendBtn = document.getElementById("sendBtn");
const statusBox = document.getElementById("status");
let spinning = false;
let selectedPrize = null;
let rotation = 0;

document.getElementById("consent").addEventListener("change", e => {
  sendBtn.disabled = !e.target.checked;
});

spinBtn.addEventListener("click", () => {
  if (spinning) return;
  spinning = true;
  selectedPrize = null;
  spinBtn.disabled = true;
  statusBox.textContent = "";
  const index = Math.floor(Math.random() * prizes.length);
  const segment = 360 / prizes.length;
  const target = 360 - (index * segment + segment / 2);
  rotation += 360 * 6 + target - (rotation % 360);
  wheel.style.transform = `rotate(${rotation}deg)`;
  setTimeout(() => {
    selectedPrize = prizes[index];
    spinning = false;
    spinBtn.disabled = false;
    spinBtn.querySelector("span").textContent = `نتیجه: ${selectedPrize.name}`;
  }, 5100);
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!selectedPrize) {
    statusBox.className = "error";
    statusBox.textContent = "ابتدا گردونه را بچرخان.";
    return;
  }
  sendBtn.disabled = true;
  sendBtn.textContent = "در حال ارسال...";
  statusBox.className = "";
  statusBox.textContent = "";
  const payload = {
    firstName: document.getElementById("firstName").value,
    lastName: document.getElementById("lastName").value,
    email: document.getElementById("email").value,
    consent: document.getElementById("consent").checked
  };
  try {
    const response = await fetch("/api/spin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "خطا در ارسال اطلاعات");
    statusBox.className = "success";
    statusBox.textContent = `نتیجه با موفقیت برای پشتیبانی ارسال شد: ${data.prize.name}`;
  } catch (err) {
    statusBox.className = "error";
    statusBox.textContent = err.message || "خطای ارتباط با سرور";
  } finally {
    sendBtn.innerHTML = 'ارسال نتیجه به پشتیبانی <span>←</span>';
    sendBtn.disabled = !document.getElementById("consent").checked;
  }
});
