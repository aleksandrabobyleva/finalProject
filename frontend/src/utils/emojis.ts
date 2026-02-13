export const EMOJI_CATEGORIES = {
  "🙂": ["🙂", "😀", "😐", "😑", "😶", "🙃", "😉", "😊", "😌", "😴"],
  "❤️": ["❤️", "🖤", "🤍", "💛", "💚", "💙", "💜", "✔️", "❌", "⭕"],
  "👍": ["👍", "👎", "👌", "✌️", "🤞", "🙏", "👏"],
  "⭐": ["⭐", "✨", "🔥", "⚡", "☀️", "🌙", "☁️", "🌈", "🎉", "🎁"],
  "🍎": ["🍎", "🍓", "🍉", "🍋", "🍞", "🍕", "🍔", "☕", "🧋"],
} as const;

export type EmojiTab = keyof typeof EMOJI_CATEGORIES;

export const EMOJI_TABS = Object.keys(EMOJI_CATEGORIES) as EmojiTab[];
