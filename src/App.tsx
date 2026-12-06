import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ScrollifyProvider } from './context/ScrollifyContext';
import { AdminPage } from './pages/AdminPage';
import { AIHubPage } from './pages/AIHubPage';
import { CommunitiesPage } from './pages/CommunitiesPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { MessagesPage } from './pages/MessagesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SavedPage } from './pages/SavedPage';
import { SearchPage } from './pages/SearchPage';
import { SettingsPage } from './pages/SettingsPage';
import { ShortsPage } from './pages/ShortsPage';
import { StudioPage } from './pages/StudioPage';
import { VideosPage } from './pages/VideosPage';
import { WatchPage } from './pages/WatchPage';

export function App() {
  return (
    <ScrollifyProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/reels" element={<ShortsPage />} />
            <Route path="/shorts" element={<ShortsPage />} />
            <Route path="/videos" element={<VideosPage />} />
            <Route path="/watch/:videoId" element={<WatchPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/saved" element={<SavedPage />} />
            <Route path="/communities" element={<CommunitiesPage />} />
            <Route path="/communities/:communityId" element={<CommunitiesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/:username" element={<ProfilePage />} />
            <Route path="/studio" element={<StudioPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/ai" element={<AIHubPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ScrollifyProvider>
  );
}

export default App;
