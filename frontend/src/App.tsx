import { Routes, Route } from "react-router-dom";

import LoginPage from "./pages/Login";
import RegisterPage from "./pages/Register";
import Home from "./pages/Home";
import ProfilePage from "./pages/Profile";
import ExplorePage from "./pages/Explore";
import PostPage from "./pages/PostPage";
import EditProfilePage from "./pages/EditProfilePage";
import NotFoundPage from "./pages/NotFoundPage";

import MessagesLayout from "./pages/messages/MessagesLayout";
import MessagesInbox from "./pages/messages/MessagesInbox";
import MessagesThread from "./pages/messages/MessagesThread";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/p/:id" element={<PostPage />} />

      <Route path="/profile/:username" element={<ProfilePage />} />
      <Route path="/accounts/edit" element={<EditProfilePage />} />

     
      <Route path="/direct" element={<MessagesLayout />}>
        <Route path="inbox" element={<MessagesInbox />} />
        <Route path="t/:threadId" element={<MessagesThread />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;