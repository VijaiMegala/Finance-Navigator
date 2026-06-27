import { useWebMCP } from "@mcp-b/react-webmcp";
import { useLocation } from "wouter";
import { highlight, clearAll, result } from "./highlight";

function DashboardTools() {
  useWebMCP({
    name: "dashboard_highlight_add_bills",
    description: "On the Dashboard screen: highlights the Bills link in the side navigation to guide the user toward adding or viewing bills.",
    handler: () => {
      const el = highlight("[data-tool='nav-bills']");
      return result(el.found ? "Bills nav item highlighted. Click it to go to the Bills screen." : el.text);
    },
  });

  useWebMCP({
    name: "dashboard_highlight_send_money",
    description: "On the Dashboard screen: highlights the 'Send Money' quick-action button.",
    handler: () => {
      const el = highlight("[data-tool='dashboard-send']");
      return result(el.found ? "'Send Money' button highlighted. Click it to start a transfer." : el.text);
    },
  });

  useWebMCP({
    name: "dashboard_highlight_pay_bills",
    description: "On the Dashboard screen: highlights the 'Pay Bills' quick-action button.",
    handler: () => {
      const el = highlight("[data-tool='dashboard-bills']");
      return result(el.found ? "'Pay Bills' button highlighted. Click it to view and pay bills." : el.text);
    },
  });

  useWebMCP({
    name: "dashboard_highlight_accounts",
    description: "On the Dashboard screen: highlights the 'Accounts' quick-action button.",
    handler: () => {
      const el = highlight("[data-tool='dashboard-accounts']");
      return result(el.found ? "'Accounts' button highlighted. Click it to view all accounts." : el.text);
    },
  });

  useWebMCP({
    name: "dashboard_highlight_pending_bills",
    description: "On the Dashboard screen: highlights the pending bills alert card if any bills are overdue or unpaid.",
    handler: () => {
      const el = highlight("[data-tool='dashboard-pending-bills']");
      return result(el.found ? "Pending bills alert highlighted. Click 'Pay Now' to pay them." : "No pending bills alert is visible right now.");
    },
  });

  useWebMCP({
    name: "highlight_clear",
    description: "Removes all active highlights from the page.",
    handler: () => {
      clearAll();
      return result("All highlights cleared.");
    },
  });

  return null;
}

function AccountsTools() {
  useWebMCP({
    name: "accounts_highlight_list",
    description: "On the Accounts screen: highlights the list of account cards so the user knows where to click.",
    handler: () => {
      const el = highlight("[data-tool='accounts-list']");
      return result(el.found ? "Account list highlighted. Click any account card to view its details and transaction history." : el.text);
    },
  });

  useWebMCP({
    name: "accounts_highlight_total_balance",
    description: "On the Accounts screen: highlights the total balance summary card.",
    handler: () => {
      const el = highlight("[data-tool='accounts-total-balance']");
      return result(el.found ? "Total balance card highlighted." : el.text);
    },
  });

  useWebMCP({
    name: "highlight_clear",
    description: "Removes all active highlights from the page.",
    handler: () => {
      clearAll();
      return result("All highlights cleared.");
    },
  });

  return null;
}

function AccountDetailTools() {
  useWebMCP({
    name: "account_detail_highlight_balance_card",
    description: "On the Account Detail screen: highlights the account balance card.",
    handler: () => {
      const el = highlight("[data-tool='account-balance-card']");
      return result(el.found ? "Account balance card highlighted." : el.text);
    },
  });

  useWebMCP({
    name: "account_detail_highlight_transactions",
    description: "On the Account Detail screen: highlights the transaction history list.",
    handler: () => {
      const el = highlight("[data-tool='account-transactions']");
      return result(el.found ? "Transaction history highlighted." : el.text);
    },
  });

  useWebMCP({
    name: "highlight_clear",
    description: "Removes all active highlights from the page.",
    handler: () => {
      clearAll();
      return result("All highlights cleared.");
    },
  });

  return null;
}

function TransferTools() {
  useWebMCP({
    name: "transfer_highlight_from_account",
    description: "On the Transfer screen: highlights the 'From Account' selector — the user must pick which account to send from.",
    handler: () => {
      const el = highlight("[data-tool='transfer-from-account']");
      return result(el.found ? "'From Account' selector highlighted. Select an account to send money from." : el.text);
    },
  });

  useWebMCP({
    name: "transfer_highlight_recipient",
    description: "On the Transfer screen: highlights the recipient/contact picker.",
    handler: () => {
      const el = highlight("[data-tool='transfer-recipient']");
      return result(el.found ? "Recipient picker highlighted. Choose a contact to send money to." : el.text);
    },
  });

  useWebMCP({
    name: "transfer_highlight_amount",
    description: "On the Transfer screen: highlights the amount input field.",
    handler: () => {
      const el = highlight("[data-tool='transfer-amount']");
      return result(el.found ? "Amount field highlighted. Enter the amount you want to send." : el.text);
    },
  });

  useWebMCP({
    name: "transfer_highlight_note",
    description: "On the Transfer screen: highlights the optional note/memo field.",
    handler: () => {
      const el = highlight("[data-tool='transfer-note']");
      return result(el.found ? "Note field highlighted. Optionally describe what this payment is for." : el.text);
    },
  });

  useWebMCP({
    name: "transfer_highlight_submit",
    description: "On the Transfer screen: highlights the 'Send Money' submit button — the final step to confirm the transfer.",
    handler: () => {
      const el = highlight("[data-tool='transfer-submit']");
      return result(el.found ? "'Send Money' button highlighted. Click it to confirm and send the transfer." : el.text);
    },
  });

  useWebMCP({
    name: "highlight_clear",
    description: "Removes all active highlights from the page.",
    handler: () => {
      clearAll();
      return result("All highlights cleared.");
    },
  });

  return null;
}

function BillsTools() {
  useWebMCP({
    name: "bills_highlight_add_bill_button",
    description: "On the Bills screen: highlights the 'Add Bill' button in the top-right corner.",
    handler: () => {
      const el = highlight("[data-tool='bills-add-btn']");
      return result(el.found ? "'Add Bill' button highlighted. Click it to add a new bill." : el.text);
    },
  });

  useWebMCP({
    name: "bills_highlight_status_tabs",
    description: "On the Bills screen: highlights the filter tabs (All / Pending / Overdue / Paid).",
    handler: () => {
      const el = highlight("[data-tool='bills-tabs']");
      return result(el.found ? "Bill status filter tabs highlighted. Use them to filter bills by status." : el.text);
    },
  });

  useWebMCP({
    name: "bills_highlight_list",
    description: "On the Bills screen: highlights the bills list.",
    handler: () => {
      const el = highlight("[data-tool='bills-list']");
      return result(el.found ? "Bills list highlighted. Each card shows the bill name, due date, amount, and a Pay button." : el.text);
    },
  });

  useWebMCP({
    name: "highlight_clear",
    description: "Removes all active highlights from the page.",
    handler: () => {
      clearAll();
      return result("All highlights cleared.");
    },
  });

  return null;
}

function NewBillTools() {
  useWebMCP({
    name: "new_bill_highlight_name",
    description: "On the Add Bill screen: highlights the Bill Name input field — the first required field.",
    handler: () => {
      const el = highlight("[data-tool='new-bill-name']");
      return result(el.found ? "Bill Name field highlighted. Enter the name of this bill (e.g. 'Electric Bill')." : el.text);
    },
  });

  useWebMCP({
    name: "new_bill_highlight_provider",
    description: "On the Add Bill screen: highlights the Provider input field (optional).",
    handler: () => {
      const el = highlight("[data-tool='new-bill-provider']");
      return result(el.found ? "Provider field highlighted. Optionally enter the company name (e.g. 'Pacific Gas & Electric')." : el.text);
    },
  });

  useWebMCP({
    name: "new_bill_highlight_amount",
    description: "On the Add Bill screen: highlights the Amount input field.",
    handler: () => {
      const el = highlight("[data-tool='new-bill-amount']");
      return result(el.found ? "Amount field highlighted. Enter the bill amount in dollars." : el.text);
    },
  });

  useWebMCP({
    name: "new_bill_highlight_due_date",
    description: "On the Add Bill screen: highlights the Due Date picker field.",
    handler: () => {
      const el = highlight("[data-tool='new-bill-due-date']");
      return result(el.found ? "Due Date field highlighted. Select when this bill is due." : el.text);
    },
  });

  useWebMCP({
    name: "new_bill_highlight_category",
    description: "On the Add Bill screen: highlights the Category dropdown selector.",
    handler: () => {
      const el = highlight("[data-tool='new-bill-category']");
      return result(el.found ? "Category dropdown highlighted. Choose a category for this bill (e.g. Utilities, Entertainment)." : el.text);
    },
  });

  useWebMCP({
    name: "new_bill_highlight_account",
    description: "On the Add Bill screen: highlights the 'Pay from account' selector (optional).",
    handler: () => {
      const el = highlight("[data-tool='new-bill-account']");
      return result(el.found ? "'Pay from account' selector highlighted. Optionally choose which account to pay this bill from." : el.text);
    },
  });

  useWebMCP({
    name: "new_bill_highlight_submit",
    description: "On the Add Bill screen: highlights the final 'Add Bill' submit button.",
    handler: () => {
      const el = highlight("[data-tool='new-bill-submit']");
      return result(el.found ? "'Add Bill' button highlighted. Click it to save and track this bill." : el.text);
    },
  });

  useWebMCP({
    name: "highlight_clear",
    description: "Removes all active highlights from the page.",
    handler: () => {
      clearAll();
      return result("All highlights cleared.");
    },
  });

  return null;
}

function ActivityTools() {
  useWebMCP({
    name: "activity_highlight_filter_tabs",
    description: "On the Activity screen: highlights the transaction type filter tabs (All / Transfers / Bills / Income).",
    handler: () => {
      const el = highlight("[data-tool='activity-tabs']");
      return result(el.found ? "Filter tabs highlighted. Use them to filter transactions by type." : el.text);
    },
  });

  useWebMCP({
    name: "activity_highlight_list",
    description: "On the Activity screen: highlights the full transaction history list.",
    handler: () => {
      const el = highlight("[data-tool='activity-list']");
      return result(el.found ? "Transaction list highlighted. Shows all transactions with type, description, date, and amount." : el.text);
    },
  });

  useWebMCP({
    name: "highlight_clear",
    description: "Removes all active highlights from the page.",
    handler: () => {
      clearAll();
      return result("All highlights cleared.");
    },
  });

  return null;
}

function ContactsTools() {
  useWebMCP({
    name: "contacts_highlight_add_button",
    description: "On the Contacts screen: highlights the 'Add Contact' button in the top-right corner.",
    handler: () => {
      const el = highlight("[data-tool='contacts-add-btn']");
      return result(el.found ? "'Add Contact' button highlighted. Click it to open the add contact dialog." : el.text);
    },
  });

  useWebMCP({
    name: "contacts_highlight_list",
    description: "On the Contacts screen: highlights the contacts grid.",
    handler: () => {
      const el = highlight("[data-tool='contacts-list']");
      return result(el.found ? "Contacts list highlighted. Each card shows the contact's name, email, phone, and a Send button." : el.text);
    },
  });

  useWebMCP({
    name: "highlight_clear",
    description: "Removes all active highlights from the page.",
    handler: () => {
      clearAll();
      return result("All highlights cleared.");
    },
  });

  return null;
}

export function WebMCPRegistry() {
  const [location] = useLocation();

  if (location === "/") return <DashboardTools />;
  if (location === "/accounts" || location.startsWith("/accounts") && !location.startsWith("/accounts/")) return <AccountsTools />;
  if (location.startsWith("/accounts/")) return <AccountDetailTools />;
  if (location === "/transfer") return <TransferTools />;
  if (location === "/bills/new") return <NewBillTools />;
  if (location === "/bills") return <BillsTools />;
  if (location === "/activity") return <ActivityTools />;
  if (location === "/contacts") return <ContactsTools />;

  return null;
}
