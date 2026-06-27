import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Accounts from "@/pages/accounts/index";
import AccountDetail from "@/pages/accounts/detail";
import Transfer from "@/pages/transfer/index";
import Bills from "@/pages/bills/index";
import NewBill from "@/pages/bills/new";
import Activity from "@/pages/activity/index";
import Contacts from "@/pages/contacts/index";
import { WebMCPRegistry } from "@/tools/registry";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <WebMCPRegistry />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/accounts" component={Accounts} />
        <Route path="/accounts/:id" component={AccountDetail} />
        <Route path="/transfer" component={Transfer} />
        <Route path="/bills" component={Bills} />
        <Route path="/bills/new" component={NewBill} />
        <Route path="/activity" component={Activity} />
        <Route path="/contacts" component={Contacts} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
