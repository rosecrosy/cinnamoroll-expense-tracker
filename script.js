// Change greeting based on the current time

const greeting = document.getElementById("greeting");

const hour = new Date().getHours();

if (hour < 12) {
  greeting.textContent = "Good Morning ☀️";
} else if (hour < 18) {
  greeting.textContent = "Good Afternoon 🌸";
} else {
  greeting.textContent = "Good Evening 🌙";
}

// Set today's date automatically

const dateInput = document.getElementById("date");

dateInput.valueAsDate = new Date();

// =============================
// Expense Storage
// =============================

// This array will temporarily store all expenses
let expenses = [];

// Local Storage Key

const STORAGE_KEY = "cinnamoroll_expenses";

// =============================
// Form Elements
// =============================

const expenseForm = document.getElementById("expenseForm");
const expenseTable = document.getElementById("expenseTable");
const expenseCount = document.getElementById("expenseCount");

const todaySpending = document.getElementById("todaySpending");
const monthSpending = document.getElementById("monthSpending");
const totalExpenses = document.getElementById("totalExpenses");

const exportBtn = document.getElementById("exportBtn");

exportBtn.addEventListener("click", exportToExcel);

const toast = document.getElementById("toast");

const cuteMessages = [
  "☁️ Expense saved successfully!",

  "🩵 Great job tracking your spending!",

  "✨ One more step toward your savings goal!",

  "🌸 Keep up the good work!",

  "૮ ˶ᵔ ᵕ ᵔ˶ ა Saved successfully!",

  "☁️ Cinnamoroll is proud of you!",
];

// Save Expense

expenseForm.addEventListener("submit", saveExpense);

function validateForm() {
  const date = document.getElementById("date").value;
  const amount = document.getElementById("amount").value;

  if (date === "") {
    showToast("📅 Don't forget to choose a date! ☁️");

    return false;
  }

  if (amount === "") {
    showToast("💰 Please enter an amount! 🩵");

    return false;
  }

  if (Number(amount) <= 0) {
    showToast("🌸 Amount must be greater than ₱0.");

    return false;
  }

  return true;
}

function saveExpense(event) {
  // Prevent page refresh
  event.preventDefault();
  if (!validateForm()) {
    return;
  }

  // Create an expense object
  const expense = {
    id: Date.now(),

    date: document.getElementById("date").value,

    category: document.getElementById("category").value,

    paymentMethod: document.getElementById("paymentMethod").value,

    amount: Number(document.getElementById("amount").value),

    notes: document.getElementById("notes").value,
  };

  // Save inside the array
  expenses.unshift(expense);
  saveToLocalStorage();
  // Refresh the table
  displayExpenses();

  updateDashboard();
  showToast();

  // Reset form
  expenseForm.reset();

  // Set today's date again
  dateInput.valueAsDate = new Date();
}

function displayExpenses() {
  expenseTable.innerHTML = "";

  if (expenses.length === 0) {
    expenseTable.innerHTML = `
            <tr>
                <td colspan="6" class="empty-table">
                    ☁️ No expenses recorded yet.
                </td>
            </tr>
        `;
  } else {
    expenses.forEach((expense) => {
      expenseTable.innerHTML += `
                <tr>
                    <td>${expense.date}</td>
                    <td>${expense.category}</td>
                    <td>${expense.paymentMethod}</td>
                    <td>₱${expense.amount.toFixed(2)}</td>
                    <td>${expense.notes}</td>
                    <td>
                        <button
                            class="delete-btn"
                            onclick="deleteExpense(${expense.id})">
                            🗑️
                        </button>
                    </td>
                </tr>
            `;
    });
  }

  expenseCount.textContent = `${expenses.length} Records`;
}

function updateDashboard() {
  const today = new Date().toISOString().split("T")[0];

  const currentMonth = today.slice(0, 7);

  let todayTotal = 0;

  let monthTotal = 0;

  expenses.forEach((expense) => {
    if (expense.date === today) {
      todayTotal += expense.amount;
    }

    if (expense.date.startsWith(currentMonth)) {
      monthTotal += expense.amount;
    }
  });

  todaySpending.textContent = `₱${todayTotal.toFixed(2)}`;

  monthSpending.textContent = `₱${monthTotal.toFixed(2)}`;

  totalExpenses.textContent = expenses.length;
}

function showToast(message = null) {
  const randomMessage =
    cuteMessages[Math.floor(Math.random() * cuteMessages.length)];

  toast.textContent = message || randomMessage;

  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// Save expenses into Local Storage

function saveToLocalStorage() {
  localStorage.setItem(
    STORAGE_KEY,

    JSON.stringify(expenses),
  );
}

// Delete an expense

function deleteExpense(id) {
  expenses = expenses.filter((expense) => expense.id !== id);

  saveToLocalStorage();

  displayExpenses();

  updateDashboard();
}

// Load expenses from Local Storage

function loadExpenses() {
  const savedExpenses = localStorage.getItem(STORAGE_KEY);

  if (savedExpenses) {
    expenses = JSON.parse(savedExpenses);
  }

  displayExpenses();

  updateDashboard();
}

// Start the application

loadExpenses();

function exportToExcel() {
  if (expenses.length === 0) {
    showToast("📭 No expenses to export!");

    return;
  }

  const exportData = expenses.map((expense) => ({
    Date: expense.date,

    Category: expense.category,

    "Payment Method": expense.paymentMethod,

    Amount: expense.amount,

    Notes: expense.notes,
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Expenses");

  XLSX.writeFile(workbook, "Cinnamoroll_Expenses.xlsx");

  showToast("📄 Excel exported successfully!");
}
