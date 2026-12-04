const batteryForm = document.getElementById("battery-model");
const batteryResult = document.getElementById("battery-result");
const breakdown = document.getElementById("battery-breakdown");
const number = new Intl.NumberFormat("fr-FR", { maximumSignificantDigits: 3 });

function showBatteryEstimate() {
  const values = new FormData(batteryForm);
  const capacity = Number(values.get("capacity"));
  const active = Number(values.get("active"));
  const sleep = Number(values.get("sleep")) / 1000;
  const awakeTime = Number(values.get("awakeTime"));
  const cycle = Number(values.get("cycle"));

  breakdown.hidden = true;
  if (!batteryForm.checkValidity() || awakeTime > cycle) {
    batteryResult.textContent = "Renseigne des valeurs valides. Le temps actif doit être compris entre zéro et la durée du cycle.";
    return;
  }

  const activeCharge = active * awakeTime;
  const sleepCharge = sleep * (cycle - awakeTime);
  const average = (activeCharge + sleepCharge) / cycle;
  if (!Number.isFinite(average) || average <= 0) {
    batteryResult.textContent = "Il faut un courant moyen supérieur à zéro pour estimer l’autonomie.";
    return;
  }

  const hours = capacity / average;
  const autonomy = hours < 24 ? number.format(hours) + " h" : number.format(hours / 24) + " jours";
  batteryResult.textContent = "Courant moyen ≈ " + number.format(average) + " mA · Autonomie ≈ " + autonomy;

  const share = 100 * activeCharge / (activeCharge + sleepCharge);
  document.getElementById("active-share").style.width = share + "%";
  document.getElementById("charge-label").textContent =
    number.format(share) + " % de la charge consommée en phase active · " + number.format(100 - share) + " % en veille";
  breakdown.hidden = false;
}

batteryForm.addEventListener("input", showBatteryEstimate);
batteryForm.addEventListener("submit", event => event.preventDefault());
showBatteryEstimate();
