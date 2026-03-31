const menu = [
  { id: "classic", category: "Poffertjes", name: "Poffertjes klassiek", description: "12 stuks met boter en poedersuiker", price: 4.5 },
  { id: "extra-butter", category: "Poffertjes", name: "Klassiek deluxe", description: "12 stuks met extra boter", price: 5.25 },
  { id: "nutella", category: "Poffertjes", name: "Nutella poffertjes", description: "12 stuks met Nutella", price: 6.5 },
  { id: "strawberry", category: "Poffertjes", name: "Aardbei special", description: "12 stuks met aardbei en slagroom", price: 6.95 },
  { id: "kids", category: "Poffertjes", name: "Kinderportie", description: "8 stuks met topping naar keuze", price: 3.75 },
  { id: "coffee", category: "Drinken", name: "Koffie", description: "Vers gezette koffie", price: 2.8 },
  { id: "cappuccino", category: "Drinken", name: "Cappuccino", description: "Met opgeschuimde melk", price: 3.4 },
  { id: "tea", category: "Drinken", name: "Thee", description: "Diverse smaken", price: 2.4 },
  { id: "choco", category: "Drinken", name: "Warme choco", description: "Met slagroom", price: 3.5 },
  { id: "cola-regular", category: "Frisdrank", name: "Cola", description: "Klassieke cola", price: 2.9 },
  { id: "cola-zero", category: "Frisdrank", name: "Cola Zero", description: "Suikervrije cola", price: 2.9 },
  { id: "fanta", category: "Frisdrank", name: "Sinas", description: "Frisdrank met sinaassmaak", price: 2.9 },
  { id: "cassis", category: "Frisdrank", name: "Cassis", description: "Zwarte bessensmaak", price: 2.9 },
  { id: "sprite", category: "Frisdrank", name: "Sprite", description: "Citroen-limoen", price: 2.9 },
  { id: "water-still", category: "Water", name: "Spa Blauw", description: "Plat mineraalwater", price: 2.2 },
  { id: "water-sparkling", category: "Water", name: "Spa Rood", description: "Bruisend mineraalwater", price: 2.2 },
  { id: "beer", category: "Alcohol", name: "Bier", description: "Pils van de tap of fles", price: 3.6 },
  { id: "white-wine", category: "Alcohol", name: "Witte wijn", description: "Glas huiswijn", price: 4.75 },
  { id: "rose", category: "Alcohol", name: "Rose", description: "Glas frisse rose", price: 4.75 },
  { id: "aperol", category: "Alcohol", name: "Aperol Spritz", description: "Zomers aperitief", price: 6.9 },
  { id: "ice-cream", category: "Desserts", name: "Vanille-ijs", description: "2 bolletjes met slagroom", price: 4.25 },
  { id: "sundae", category: "Desserts", name: "Poffertjes sundae", description: "Mini poffertjes met ijs en saus", price: 6.75 },
  { id: "cheesecake", category: "Desserts", name: "Cheesecake punt", description: "Romig en fris", price: 4.95 },
  { id: "brownie", category: "Desserts", name: "Warme brownie", description: "Met chocoladesaus", price: 5.25 }
];

const storageKey = "poffertjeskraam-state";

const elements = {
  menuItems: document.getElementById("menuItems"),
  orderForm: document.getElementById("orderForm"),
  locationType: document.getElementById("locationType"),
  locationValue: document.getElementById("locationValue"),
  notes: document.getElementById("notes"),
  currentTotal: document.getElementById("currentTotal"),
  orderList: document.getElementById("orderList"),
  emptyState: document.getElementById("emptyState"),
  openOrderCount: document.getElementById("openOrderCount"),
  dailyRevenue: document.getElementById("dailyRevenue"),
  clearDayButton: document.getElementById("clearDayButton"),
  orderCardTemplate: document.getElementById("orderCardTemplate")
};

let state = loadState();

renderMenu();
updateCurrentTotal();
renderOrders();
syncLocationPlaceholder();

elements.locationType.addEventListener("change", syncLocationPlaceholder);
elements.orderForm.addEventListener("input", updateCurrentTotal);
elements.orderForm.addEventListener("submit", handleSubmit);
elements.clearDayButton.addEventListener("click", clearDay);

function renderMenu() {
  elements.menuItems.innerHTML = "";
  const groupedMenu = menu.reduce((groups, item) => {
    groups[item.category] ??= [];
    groups[item.category].push(item);
    return groups;
  }, {});

  Object.entries(groupedMenu).forEach(([category, items]) => {
    const section = document.createElement("section");
    section.className = "menu-category";

    const heading = document.createElement("div");
    heading.className = "menu-category-header";
    heading.innerHTML = `<h3>${category}</h3>`;
    section.appendChild(heading);

    const grid = document.createElement("div");
    grid.className = "menu-grid";

    items.forEach((item) => {
      const card = document.createElement("label");
      card.className = "menu-item";
      card.innerHTML = `
        <div class="menu-item-header">
          <div>
            <div class="menu-item-name">${item.name}</div>
            <small>${item.description}</small>
          </div>
          <span class="menu-item-price">${formatCurrency(item.price)}</span>
        </div>
        <div class="menu-item-controls">
          <span>Aantal</span>
          <input
            class="qty-input"
            type="number"
            min="0"
            max="20"
            step="1"
            value="0"
            data-menu-id="${item.id}"
            aria-label="Aantal voor ${item.name}"
          >
        </div>
      `;
      grid.appendChild(card);
    });

    section.appendChild(grid);
    elements.menuItems.appendChild(section);
  });
}

function updateCurrentTotal() {
  const total = collectSelectedItems().reduce((sum, item) => sum + (item.price * item.quantity), 0);
  elements.currentTotal.textContent = formatCurrency(total);
}

function handleSubmit(event) {
  event.preventDefault();

  const selectedItems = collectSelectedItems();
  if (!selectedItems.length) {
    window.alert("Voeg minstens een product toe aan de bestelling.");
    return;
  }

  const locationType = elements.locationType.value;
  const rawLocation = elements.locationValue.value.trim();
  const locationValue = rawLocation || (locationType === "table" ? "Onbekende tafel" : "Afhaal");

  const order = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    locationType,
    locationLabel: locationType === "table" ? "Tafel" : "Afhaal",
    locationValue,
    notes: elements.notes.value.trim(),
    items: selectedItems,
    total: selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  };

  state.orders.unshift(order);
  state.dailyRevenue += order.total;
  persistState();
  renderOrders();
  resetForm();
}

function collectSelectedItems() {
  return Array.from(elements.menuItems.querySelectorAll(".qty-input"))
    .map((input) => {
      const quantity = Number(input.value);
      const item = menu.find((entry) => entry.id === input.dataset.menuId);
      return quantity > 0 ? { ...item, quantity } : null;
    })
    .filter(Boolean);
}

function renderOrders() {
  elements.orderList.innerHTML = "";
  elements.emptyState.hidden = state.orders.length > 0;

  state.orders.forEach((order) => {
    const fragment = elements.orderCardTemplate.content.cloneNode(true);
    fragment.querySelector(".order-location").textContent = order.locationLabel;
    fragment.querySelector(".order-title").textContent = order.locationValue;

    const itemsList = fragment.querySelector(".order-items");
    order.items.forEach((item) => {
      const listItem = document.createElement("li");
      listItem.textContent = `${item.quantity}x ${item.name}`;
      itemsList.appendChild(listItem);
    });

    const notesElement = fragment.querySelector(".order-notes");
    notesElement.textContent = order.notes ? `Opmerking: ${order.notes}` : "Geen opmerkingen";

    fragment.querySelector(".order-time").textContent = formatDateTime(order.createdAt);
    fragment.querySelector(".order-total").textContent = formatCurrency(order.total);

    fragment.querySelector(".complete-button").addEventListener("click", () => {
      state.orders = state.orders.filter((entry) => entry.id !== order.id);
      persistState();
      renderOrders();
    });

    elements.orderList.appendChild(fragment);
  });

  elements.openOrderCount.textContent = String(state.orders.length);
  elements.dailyRevenue.textContent = formatCurrency(state.dailyRevenue);
}

function resetForm() {
  elements.orderForm.reset();
  syncLocationPlaceholder();
  elements.menuItems.querySelectorAll(".qty-input").forEach((input) => {
    input.value = "0";
  });
  updateCurrentTotal();
  elements.locationValue.focus();
}

function syncLocationPlaceholder() {
  const isTable = elements.locationType.value === "table";
  elements.locationValue.placeholder = isTable ? "Bijv. Tafel 4" : "Bijv. Anna of Ticket 12";
}

function clearDay() {
  if (!state.orders.length && state.dailyRevenue === 0) {
    return;
  }

  const confirmed = window.confirm("Weet je zeker dat je alle open bestellingen en de dagomzet wilt resetten?");
  if (!confirmed) {
    return;
  }

  state = createInitialState();
  persistState();
  renderOrders();
}

function persistState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function loadState() {
  const stored = localStorage.getItem(storageKey);

  if (!stored) {
    return createInitialState();
  }

  try {
    const parsed = JSON.parse(stored);
    const orders = Array.isArray(parsed.orders) ? parsed.orders : [];
    const dailyRevenue = Number.isFinite(parsed.dailyRevenue) ? parsed.dailyRevenue : 0;
    return { orders, dailyRevenue };
  } catch {
    return createInitialState();
  }
}

function createInitialState() {
  return {
    orders: [],
    dailyRevenue: 0
  };
}

function formatCurrency(value) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR"
  }).format(value);
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("nl-NL", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}
