import { Route, Routes } from 'react-router'
import NotFoundPage from '../components/NotFoundPage'
import ChatPage from '../features/chat/ChatPage'
import DocumentsPage from '../features/documents/DocumentsPage'
import ModelSettingsPage from '../features/models/ModelSettingsPage'
import NotesPage from '../features/notes/NotesPage'
import { AppLayout } from '../layouts/AppLayout'

/** Route table. Angular equivalent: app.routes.ts. */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<ChatPage />} />
        <Route path="documents" element={<DocumentsPage />} />
        <Route path="settings" element={<ModelSettingsPage />} />
        <Route path="notes" element={<NotesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
