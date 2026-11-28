import { Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { SolanaProvider } from '@/components/providers/SolanaProvider';
import { AppLayout } from '@/components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import CreateDeal from './pages/CreateDeal';
import AiAssistant from './pages/AiAssistant';
import MyDeals from './pages/MyDeals';
import DealDetails from './pages/DealDetails';
import TransactionHistory from './pages/TransactionHistory';
import Settings from './pages/Settings';
import About from './pages/About';
import NotFound from './pages/NotFound';

const App = () => (
    <SolanaProvider>
        <Routes>
                <Route element={<AppLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="dashboard" element={<Dashboard />} />
                <Route path="/create" element={<CreateDeal />} />
                <Route path="/assistant" element={<AiAssistant />} />
                <Route path="/deals" element={<MyDeals />} />
                <Route path="/deals/:dealAddress" element={<DealDetails />} />
                <Route path="/history" element={<TransactionHistory />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
        <Toaster />
    </SolanaProvider>
);

export default App;