import UserIcon from "../../images/menu/profile.png";

export default function Recomendations() {
  const users = [
    { id: 1, username: "john_doe", name: "John Doe" },
    { id: 2, username: "anna_smith", name: "Anna Smith" },
    { id: 3, username: "alex_dev", name: "Alex Developer" },
    { id: 4, username: "maria_lee", name: "Maria Lee" },
    { id: 5, username: "design_girl", name: "Creative Designer" },
  ];

  return (
    <div className="flex flex-col gap-4">
      {users.map((user) => (
        <div key={user.id} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={UserIcon}
              alt={user.username}
              className="w-8 h-8 rounded-full object-cover"
            />

            <div className="flex flex-col">
              <span className="text-sm font-semibold text-[var(--color-primary-text)]">
                {user.username}
              </span>
              <span className="text-xs text-[var(--color-secondary-text)]">
                {user.name}
              </span>
            </div>
          </div>

          <button className="text-xs font-semibold text-[var(--color-primary-button)] hover:text-[var(--color-primary-button-hover)] transition-colors">
            Follow
          </button>
        </div>
      ))}
    </div>
  );
}
