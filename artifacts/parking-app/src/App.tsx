import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Layout } from "./components/layout";
import Login from "./pages/login";
import MapPage from "./pages/map";
import ParkingPage from "./pages/parking";
import PaymentPage from "./pages/payment";
import SuccessPage from "./pages/success";
import MyBookingsPage from "./pages/my-bookings";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={MapPage} />
      <Route path="/login" component={Login} />
      <Route path="/map" component={MapPage} />
      <Route path="/parking/:id" component={ParkingPage} />
      <Route path="/payment" component={PaymentPage} />
      <Route path="/success" component={SuccessPage} />
      <Route path="/my-bookings" component={MyBookingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Layout>
            <Router />
          </Layout>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
