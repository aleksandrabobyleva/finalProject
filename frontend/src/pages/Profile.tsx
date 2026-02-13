import React from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import PostModal from "../components/modal/PostModal";
import PostTile from "../components/postCard/PostTile";

import { useProfilePage } from "../hooks/useProfilePage";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { username } = useParams<{ username: string }>();

  const {
    profile,
    posts,
    loading,
    onFollowToggle,
    isModalOpen,
    modalPost,
    openPost,
    closeModal,

    
    applyPostEdit,
    applyPostDelete,
  } = useProfilePage(username);

  if (loading) {
    return (
      <>
        <Sidebar />
        <div className="min-h-screen bg-white md:ml-[72px] xl:ml-[244px] flex items-center justify-center">
          Loading...
        </div>
      </>
    );
  }

  if (!profile) {
    return (
      <>
        <Sidebar />
        <div className="min-h-screen bg-white md:ml-[72px] xl:ml-[244px] flex items-center justify-center">
          Profile not found
        </div>
      </>
    );
  }

  const hasPosts = posts.length > 0;

  return (
    <>
      <Sidebar />

      <div className="min-h-screen bg-white md:ml-[72px] xl:ml-[244px]">
        <div className="max-w-[935px] mx-auto px-4 pt-8 pb-10">
          {/* HEADER */}
          <div className="flex gap-8 md:gap-16 items-start">
            {/* Avatar */}
            <div className="w-[120px] h-[120px] md:w-[150px] md:h-[150px] rounded-full overflow-hidden shrink-0">
              <img
                src={profile.profile_image}
                alt={profile.username}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-center gap-4 flex-wrap">
                <h1 className="text-xl font-semibold">{profile.username}</h1>

                {profile.isOwner ? (
                  <button
                    onClick={() => navigate("/accounts/edit")}
                    className="px-4 h-8 rounded-lg bg-[var(--color-bg-search)] text-sm font-semibold hover:opacity-80">
                    Edit profile
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={onFollowToggle}
                      className={`px-4 h-[32px] w-[132px] rounded-lg text-sm font-semibold hover:opacity-90 ${
                        profile.isFollowedByOwner
                          ? "bg-[var(--color-bg-search)]"
                          : "bg-[var(--color-primary-button)] text-white"
                      }`}>
                      {profile.isFollowedByOwner ? "Following" : "Follow"}
                    </button>

                    <button className="px-4 h-[32px] w-[190px] rounded-lg bg-[var(--color-bg-search)] text-sm font-semibold hover:opacity-80">
                      Message
                    </button>
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="flex gap-12 mt-6 text-sm">
                <div>
                  <span className="font-semibold">{profile.post_count}</span>{" "}
                  posts
                </div>
                <div>
                  <span className="font-semibold">
                    {profile.followers_count}
                  </span>{" "}
                  followers
                </div>
                <div>
                  <span className="font-semibold">
                    {profile.followings_count}
                  </span>{" "}
                  following
                </div>
              </div>

              {/* Bio */}
              <div className="mt-6 text-sm w-[500px] mb-6">
                {!!profile.bio && (
                  <div className="whitespace-pre-wrap mt-1">{profile.bio}</div>
                )}

                {!!profile.bio_website && (
                  <a
                    className="mt-4 inline-block text-[var(--color-primary-button)] hover:underline"
                    href={profile.bio_website}
                    target="_blank"
                    rel="noreferrer">
                    {profile.bio_website}
                  </a>
                )}
              </div>
            </div>
          </div>

           
          {!hasPosts && (
            <>
              <div className="border-t border-[var(--color-separator)] mt-10" />

              <div className="flex justify-center gap-12 text-xs font-semibold text-[var(--color-secondary-text)] tracking-widest py-4">
                <button className="text-black">POSTS</button>
              </div>
            </>
          )}

          {/* POSTS GRID / EMPTY */}
          {!hasPosts ? (
            <div className="py-14 text-center text-sm text-[var(--color-secondary-text)]">
              No posts yet.
            </div>
          ) : (
            <div className="pt-6 grid grid-cols-3 gap-0">
              {posts.map((p) => (
                <PostTile
                  key={p._id}
                  image={p.image}
                  likeCount={p.like_count ?? 0}
                  commentsCount={p.commentsCount ?? 0}
                  mediaCount={p.media_count ?? 1}
                  onClick={() => openPost(p._id)}
                  className="w-full aspect-square block"
                />
              ))}
            </div>
          )}
        </div>
      </div>

       
      <PostModal
        open={isModalOpen}
        post={modalPost}
        onClose={closeModal}
        onPostEdited={applyPostEdit}
        onPostDeleted={applyPostDelete}
      />
    </>
  );
}
