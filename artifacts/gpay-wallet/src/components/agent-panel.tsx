import { useRef, useMemo } from "react";
import { useLocation } from "wouter";
import { useWebMCPBridge, type MCPTool } from "@/hooks/useWebMCPBridge";
import { highlight, clearAll } from "@/tools/highlight";

const AGENT_URL = "https://d701250a-e385-4b99-8d66-b4cf26159672-00-2wsms7iy1yaqo.pike.replit.dev/agent/";

const CLEAR_TOOL: MCPTool = {
  name: "highlight_clear",
  description: "Removes all active highlights from the page.",
  handler: () => clearAll(),
};

function dashboardTools(): MCPTool[] {
  return [
    {
      name: "dashboard_highlight_send_money",
      description: "On the Dashboard screen: highlights the 'Send Money' quick-action button.",
      handler: () => highlight("[data-tool='dashboard-send']"),
    },
    {
      name: "dashboard_highlight_pay_bills",
      description: "On the Dashboard screen: highlights the 'Pay Bills' quick-action button.",
      handler: () => highlight("[data-tool='dashboard-bills']"),
    },
    {
      name: "dashboard_highlight_accounts",
      description: "On the Dashboard screen: highlights the 'Accounts' quick-action button.",
      handler: () => highlight("[data-tool='dashboard-accounts']"),
    },
    {
      name: "dashboard_highlight_pending_bills",
      description: "On the Dashboard screen: highlights the pending bills alert card if visible.",
      handler: () => highlight("[data-tool='dashboard-pending-bills']"),
    },
    {
      name: "dashboard_highlight_nav_bills",
      description: "Highlights the Bills link in the side navigation.",
      handler: () => highlight("[data-tool='nav-bills']"),
    },
    CLEAR_TOOL,
  ];
}

function accountsTools(): MCPTool[] {
  return [
    {
      name: "accounts_highlight_total_balance",
      description: "On the Accounts screen: highlights the total balance summary card.",
      handler: () => highlight("[data-tool='accounts-total-balance']"),
    },
    {
      name: "accounts_highlight_list",
      description: "On the Accounts screen: highlights the list of account cards.",
      handler: () => highlight("[data-tool='accounts-list']"),
    },
    CLEAR_TOOL,
  ];
}

function accountDetailTools(): MCPTool[] {
  return [
    {
      name: "account_detail_highlight_balance_card",
      description: "On the Account Detail screen: highlights the account balance card.",
      handler: () => highlight("[data-tool='account-balance-card']"),
    },
    {
      name: "account_detail_highlight_transactions",
      description: "On the Account Detail screen: highlights the transaction history list.",
      handler: () => highlight("[data-tool='account-transactions']"),
    },
    CLEAR_TOOL,
  ];
}

function transferTools(): MCPTool[] {
  return [
    {
      name: "transfer_highlight_from_account",
      description: "On the Transfer screen: highlights the 'From Account' selector.",
      handler: () => highlight("[data-tool='transfer-from-account']"),
    },
    {
      name: "transfer_highlight_recipient",
      description: "On the Transfer screen: highlights the recipient/contact picker.",
      handler: () => highlight("[data-tool='transfer-recipient']"),
    },
    {
      name: "transfer_highlight_amount",
      description: "On the Transfer screen: highlights the amount input field.",
      handler: () => highlight("[data-tool='transfer-amount']"),
    },
    {
      name: "transfer_highlight_note",
      description: "On the Transfer screen: highlights the optional note/memo field.",
      handler: () => highlight("[data-tool='transfer-note']"),
    },
    {
      name: "transfer_highlight_submit",
      description: "On the Transfer screen: highlights the 'Send Money' submit button.",
      handler: () => highlight("[data-tool='transfer-submit']"),
    },
    CLEAR_TOOL,
  ];
}

function billsTools(): MCPTool[] {
  return [
    {
      name: "bills_highlight_add_bill_button",
      description: "On the Bills screen: highlights the 'Add Bill' button.",
      handler: () => highlight("[data-tool='bills-add-btn']"),
    },
    {
      name: "bills_highlight_status_tabs",
      description: "On the Bills screen: highlights the filter tabs (All / Pending / Overdue / Paid).",
      handler: () => highlight("[data-tool='bills-tabs']"),
    },
    {
      name: "bills_highlight_list",
      description: "On the Bills screen: highlights the bills list.",
      handler: () => highlight("[data-tool='bills-list']"),
    },
    CLEAR_TOOL,
  ];
}

function newBillTools(): MCPTool[] {
  return [
    {
      name: "new_bill_highlight_name",
      description: "On the Add Bill screen: highlights the Bill Name input field.",
      handler: () => highlight("[data-tool='new-bill-name']"),
    },
    {
      name: "new_bill_highlight_provider",
      description: "On the Add Bill screen: highlights the Provider input field.",
      handler: () => highlight("[data-tool='new-bill-provider']"),
    },
    {
      name: "new_bill_highlight_amount",
      description: "On the Add Bill screen: highlights the Amount input field.",
      handler: () => highlight("[data-tool='new-bill-amount']"),
    },
    {
      name: "new_bill_highlight_due_date",
      description: "On the Add Bill screen: highlights the Due Date picker.",
      handler: () => highlight("[data-tool='new-bill-due-date']"),
    },
    {
      name: "new_bill_highlight_category",
      description: "On the Add Bill screen: highlights the Category dropdown.",
      handler: () => highlight("[data-tool='new-bill-category']"),
    },
    {
      name: "new_bill_highlight_account",
      description: "On the Add Bill screen: highlights the 'Pay from account' selector.",
      handler: () => highlight("[data-tool='new-bill-account']"),
    },
    {
      name: "new_bill_highlight_submit",
      description: "On the Add Bill screen: highlights the 'Add Bill' submit button.",
      handler: () => highlight("[data-tool='new-bill-submit']"),
    },
    CLEAR_TOOL,
  ];
}

function activityTools(): MCPTool[] {
  return [
    {
      name: "activity_highlight_filter_tabs",
      description: "On the Activity screen: highlights the transaction type filter tabs.",
      handler: () => highlight("[data-tool='activity-tabs']"),
    },
    {
      name: "activity_highlight_list",
      description: "On the Activity screen: highlights the full transaction history list.",
      handler: () => highlight("[data-tool='activity-list']"),
    },
    CLEAR_TOOL,
  ];
}

function contactsTools(): MCPTool[] {
  return [
    {
      name: "contacts_highlight_add_button",
      description: "On the Contacts screen: highlights the 'Add Contact' button.",
      handler: () => highlight("[data-tool='contacts-add-btn']"),
    },
    {
      name: "contacts_highlight_list",
      description: "On the Contacts screen: highlights the contacts grid.",
      handler: () => highlight("[data-tool='contacts-list']"),
    },
    CLEAR_TOOL,
  ];
}

function useRouteTools(location: string): MCPTool[] {
  return useMemo(() => {
    if (location === "/") return dashboardTools();
    if (location.startsWith("/accounts/")) return accountDetailTools();
    if (location === "/accounts") return accountsTools();
    if (location === "/transfer") return transferTools();
    if (location === "/bills/new") return newBillTools();
    if (location === "/bills") return billsTools();
    if (location === "/activity") return activityTools();
    if (location === "/contacts") return contactsTools();
    return [CLEAR_TOOL];
  }, [location]);
}

export function AgentPanel() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [location] = useLocation();
  const tools = useRouteTools(location);

  useWebMCPBridge(iframeRef, tools);

  return (
    <iframe
      ref={iframeRef}
      src={AGENT_URL}
      className="w-full h-full border-none"
      title="PayFlow Assistant"
      allow="microphone"
    />
  );
}
