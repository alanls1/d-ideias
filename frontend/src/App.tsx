import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { EditIdeaPage } from './pages/EditIdeaPage'
import { IdeaDetailsPage } from './pages/IdeaDetailsPage'
import { IdeaListPage } from './pages/IdeaListPage'
import { NewIdeaPage } from './pages/NewIdeaPage'
import { NotFoundPage } from './pages/NotFoundPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<IdeaListPage />} />
        <Route path="ideas/new" element={<NewIdeaPage />} />
        <Route path="ideas/:id" element={<IdeaDetailsPage />} />
        <Route path="ideas/:id/edit" element={<EditIdeaPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
