/** BTD Geo-Expedition Modernism: the route architecture gives every BTD business line a precise, premium destination. */
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import Tours from "@/pages/Tours";
import Events from "@/pages/Events";
import Caterers from "@/pages/Caterers";
import Hospitality from "@/pages/Hospitality";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import Concierge from "@/pages/Concierge";
import ConciergeDashboard from "@/pages/ConciergeDashboard";
import Account from "@/pages/Account";
import Login from "@/pages/Login";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

function Router() { return <Switch><Route path="/" component={Home} /><Route path="/tours" component={Tours} /><Route path="/events" component={Events} /><Route path="/caterers" component={Caterers} /><Route path="/hospitality" component={Hospitality} /><Route path="/about" component={About} /><Route path="/contact" component={Contact} /><Route path="/ai-concierge" component={Concierge} /><Route path="/admin" component={ConciergeDashboard} /><Route path="/concierge-dashboard" component={ConciergeDashboard} /><Route path="/account" component={Account} /><Route path="/login" component={Login} /><Route path="/journeys" component={Tours} /><Route path="/rally-events" component={Events} /><Route path="/plan" component={Contact} /><Route path="/404" component={NotFound} /><Route component={NotFound} /></Switch>; }
function App() { return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster position="top-right" richColors /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>; }
export default App;
