const orders = [
  { id: "#MN-1048", customer: "Ayesha Khan", date: "18 Dec, 2026", amount: "$248.00", status: "Completed" },
  { id: "#MN-1047", customer: "Daniel Cooper", date: "18 Dec, 2026", amount: "$124.50", status: "Processing" },
  { id: "#MN-1046", customer: "Sara Malik", date: "17 Dec, 2026", amount: "$89.20", status: "Pending" },
  { id: "#MN-1045", customer: "Omar Ali", date: "17 Dec, 2026", amount: "$410.00", status: "Completed" },
  { id: "#MN-1044", customer: "Emma Wilson", date: "16 Dec, 2026", amount: "$176.30", status: "Processing" }
];

const tableBody = document.getElementById("ordersTable");
const orderSearch = document.getElementById("orderSearch");
const statusFilter = document.getElementById("statusFilter");
const globalSearch = document.getElementById("globalSearch");

function initials(name) {
  return name
    .split(" ")
    .map(part => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function renderOrders() {
  const query = (orderSearch.value || globalSearch.value).trim().toLowerCase();
  const status = statusFilter.value;
  const filtered = orders.filter(order => {
    const matchesQuery = [order.id, order.customer, order.amount, order.status]
      .join(" ")
      .toLowerCase()
      .includes(query);
    const matchesStatus = status === "all" || order.status === status;
    return matchesQuery && matchesStatus;
  });

  tableBody.innerHTML = filtered.length
    ? filtered.map(order => `
      <tr>
        <td><strong>${order.id}</strong></td>
        <td><div class="customer-cell"><span class="customer-avatar">${initials(order.customer)}</span>${order.customer}</div></td>
        <td>${order.date}</td>
        <td><strong>${order.amount}</strong></td>
        <td><span class="status ${order.status}">${order.status}</span></td>
        <td><button class="row-action" type="button" aria-label="Actions for ${order.id}">•••</button></td>
      </tr>
    `).join("")
    : `<tr><td colspan="6">No matching orders found.</td></tr>`;
}

const chartData = {
  7: [38, 54, 47, 68, 62, 82, 76],
  30: [28, 45, 38, 63, 56, 78, 69, 88, 74, 92],
  90: [32, 49, 43, 58, 71, 65, 84, 77, 95, 88]
};

function renderChart(period) {
  const svg = document.getElementById("salesChart");
  const values = chartData[period] || chartData[30];
  const width = 700;
  const height = 230;
  const padTop = 12;
  const padBottom = 24;
  const max = 100;
  const points = values.map((value, index) => {
    const x = values.length === 1 ? 0 : index * (width / (values.length - 1));
    const y = padTop + (height - padTop - padBottom) * (1 - value / max);
    return [x, y];
  });

  const line = points.map((point, index) => `${index ? "L" : "M"} ${point[0].toFixed(1)} ${point[1].toFixed(1)}`).join(" ");
  const area = `${line} L ${width} ${height - padBottom} L 0 ${height - padBottom} Z`;
  const ordersPoints = values.map((value, index) => {
    const x = values.length === 1 ? 0 : index * (width / (values.length - 1));
    const y = padTop + (height - padTop - padBottom) * (1 - (value * 0.72) / max);
    return [x, y];
  });
  const ordersLine = ordersPoints.map((point, index) => `${index ? "L" : "M"} ${point[0].toFixed(1)} ${point[1].toFixed(1)}`).join(" ");
  const grid = [0.1, 0.38, 0.66, 0.94].map(ratio =>
    `<line x1="0" y1="${height * ratio}" x2="${width}" y2="${height * ratio}" stroke="var(--line)" stroke-width="1"/>`
  ).join("");
  const dots = points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="var(--surface)" stroke="var(--cyan)" stroke-width="2"/>`).join("");

  svg.innerHTML = `
    ${grid}
    <defs>
      <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--cyan)" stop-opacity=".28"/>
        <stop offset="100%" stop-color="var(--cyan)" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="${area}" fill="url(#areaFill)"/>
    <path d="${line}" fill="none" stroke="var(--cyan)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${ordersLine}" fill="none" stroke="var(--coral)" stroke-width="2" stroke-dasharray="7 6" stroke-linecap="round" stroke-linejoin="round"/>
    ${dots}
  `;

  const total = period === "7" ? "$11.8K" : period === "90" ? "$142.6K" : "$48.3K";
  document.getElementById("chartTotal").textContent = total;
}

[orderSearch, globalSearch].forEach(input => input.addEventListener("input", renderOrders));
statusFilter.addEventListener("change", renderOrders);

document.getElementById("periodSelect").addEventListener("change", event => renderChart(event.target.value));

const themeToggle = document.getElementById("themeToggle");
function applyTheme(theme) {
  document.body.classList.toggle("light", theme === "light");
  themeToggle.textContent = theme === "light" ? "☾" : "☀";
  themeToggle.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
  localStorage.setItem("task2-theme", theme);
}
const savedTheme = localStorage.getItem("task2-theme") || "dark";
applyTheme(savedTheme);
themeToggle.addEventListener("click", () => applyTheme(document.body.classList.contains("light") ? "dark" : "light"));

const sidebar = document.getElementById("sidebar");
document.getElementById("mobileMenu").addEventListener("click", () => sidebar.classList.toggle("open"));

const modal = document.getElementById("orderModal");
document.getElementById("openOrderModal").addEventListener("click", () => modal.showModal());
document.querySelector(".modal-close").addEventListener("click", () => modal.close());
document.querySelector(".cancel-button").addEventListener("click", () => modal.close());

document.getElementById("orderForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const customer = data.get("customer").toString().trim();
  const amount = Number(data.get("amount"));
  if (!customer || !amount) return;
  orders.unshift({
    id: `#MN-${1050 + orders.length}`,
    customer,
    date: "18 Dec, 2026",
    amount: `$${amount.toFixed(2)}`,
    status: data.get("status").toString()
  });
  form.reset();
  modal.close();
  renderOrders();
  document.getElementById("ordersKpi").textContent = (1429 + 1).toLocaleString();
});

document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    globalSearch.focus();
  }
});

let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

document.querySelectorAll(".side-nav a[data-view]").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    document.querySelectorAll(".side-nav a").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
    const target = document.querySelector(link.getAttribute("href"));
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (!["Overview", "Orders", "Products", "Analytics"].includes(link.dataset.view)) {
      showToast(`${link.dataset.view} panel is ready for configuration.`);
    }
    if (window.innerWidth <= 760) sidebar.classList.remove("open");
  });
});

document.getElementById("viewReport").addEventListener("click", () => {
  document.getElementById("sales-performance").scrollIntoView({ behavior: "smooth", block: "center" });
  showToast("Sales performance report opened.");
});

document.getElementById("notificationButton").addEventListener("click", () => {
  document.querySelector(".notification i")?.remove();
  showToast("You’re all caught up — no unread notifications.");
});

const accountPopover = document.getElementById("accountPopover");
document.getElementById("accountMenu").addEventListener("click", event => {
  event.stopPropagation();
  accountPopover.hidden = !accountPopover.hidden;
});
document.getElementById("settingsAction").addEventListener("click", () => {
  accountPopover.hidden = true;
  showToast("Profile & settings opened.");
});
document.addEventListener("click", event => {
  if (!accountPopover.contains(event.target) && event.target.id !== "accountMenu") accountPopover.hidden = true;
});

renderChart("30");
renderOrders();
