// Notes' menu bar as Finbar sees it, for the interactive hero demo.
// Item names and key equivalents follow the real app (macOS 26).

export type MenuNode = {
  title: string;
  key?: string;
  checked?: boolean;
  disabled?: boolean;
  /** What choosing the item does to the demo note, if anything. */
  action?: string;
  children?: MenuNode[];
};

const items = (...titles: string[]): MenuNode[] => titles.map((title) => ({ title }));

export const menuBar: MenuNode[] = [
  {
    title: "Apple",
    children: [
      { title: "About This Mac" },
      { title: "System Settings…" },
      { title: "App Store…" },
      {
        title: "Recent Items",
        children: items("BarberPoleView.swift", "Finbar.xcodeproj", "MenuBarRuleDialogFeature.swift", "Clear Menu"),
      },
      { title: "Force Quit Notes", key: "⌥⇧⌘⎋" },
      { title: "Sleep" },
      { title: "Restart…" },
      { title: "Shut Down…" },
      { title: "Lock Screen", key: "⌃⌘Q" },
      { title: "Log Out…", key: "⇧⌘Q" },
    ],
  },
  {
    title: "Notes",
    children: [
      { title: "About Notes" },
      { title: "Settings…", key: "⌘," },
      { title: "Services", children: items("Make Sticky", "Search With Google", "Show in Finder") },
      { title: "Hide Notes", key: "⌘H" },
      { title: "Hide Others", key: "⌥⌘H" },
      { title: "Show All", disabled: true },
      { title: "Quit Notes", key: "⌘Q" },
    ],
  },
  {
    title: "File",
    children: [
      { title: "New Note", key: "⌘N" },
      { title: "New Folder", key: "⇧⌘N" },
      { title: "New Smart Folder" },
      { title: "Share", children: items("Collaborate…", "Send Copy…", "Mail", "Messages", "AirDrop") },
      { title: "Close", key: "⌘W" },
      { title: "Import to Notes…" },
      { title: "Export as PDF…" },
      { title: "Open Note in New Window" },
      { title: "Pin Note" },
      { title: "Lock Note" },
      { title: "Duplicate Note", key: "⌘D" },
      { title: "Print…", key: "⌘P" },
    ],
  },
  {
    title: "Edit",
    children: [
      { title: "Undo", key: "⌘Z" },
      { title: "Redo", key: "⇧⌘Z", disabled: true },
      { title: "Cut", key: "⌘X" },
      { title: "Copy", key: "⌘C" },
      { title: "Paste", key: "⌘V" },
      { title: "Paste and Match Style", key: "⌥⇧⌘V" },
      { title: "Delete" },
      { title: "Select All", key: "⌘A" },
      {
        title: "Find",
        children: [
          { title: "Find…", key: "⌘F" },
          { title: "Find and Replace…", key: "⌥⌘F" },
          { title: "Find Next", key: "⌘G" },
          { title: "Find Previous", key: "⇧⌘G" },
          { title: "Use Selection for Find", key: "⌘E" },
        ],
      },
      {
        title: "Spelling and Grammar",
        children: [
          { title: "Show Spelling and Grammar", key: "⌘:" },
          { title: "Check Document Now", key: "⌘;" },
          { title: "Check Spelling While Typing", checked: true },
          { title: "Correct Spelling Automatically", checked: true },
        ],
      },
      {
        title: "Substitutions",
        children: [
          { title: "Smart Quotes", checked: true },
          { title: "Smart Dashes", checked: true },
          { title: "Smart Links", checked: true },
          { title: "Smart Lists", checked: true },
          { title: "Text Replacement", checked: true },
        ],
      },
      {
        title: "Transformations",
        children: [
          { title: "Make Upper Case", action: "upper" },
          { title: "Make Lower Case", action: "lower" },
          { title: "Capitalize", action: "capitalize" },
        ],
      },
      { title: "Speech", children: items("Start Speaking", "Stop Speaking") },
      { title: "AutoFill", children: items("Passwords…", "Contact…") },
      { title: "Emoji & Symbols", key: "🌐E" },
    ],
  },
  {
    title: "Format",
    children: [
      { title: "Title", key: "⇧⌘T", action: "size:title" },
      { title: "Heading", key: "⇧⌘H", action: "size:heading" },
      { title: "Subheading", key: "⇧⌘J", action: "size:subheading" },
      { title: "Body", key: "⇧⌘B", action: "size:body" },
      { title: "Monostyled", key: "⇧⌘M", action: "size:mono" },
      { title: "Bulleted List", key: "⇧⌘7", action: "list:•" },
      { title: "Dashed List", key: "⇧⌘8", action: "list:–" },
      { title: "Numbered List", key: "⇧⌘9", action: "list:1." },
      { title: "Block Quote", key: "⌘'", action: "quote" },
      { title: "Checklist", key: "⇧⌘L", action: "list:○" },
      { title: "Mark as Checked", key: "⇧⌘U", disabled: true },
      {
        title: "More",
        children: [
          { title: "Check All" },
          { title: "Uncheck All" },
          { title: "Move Checked to Bottom", disabled: true },
          { title: "Delete Checked", disabled: true },
        ],
      },
      { title: "Move Item", children: [{ title: "Up", disabled: true }, { title: "Down", disabled: true }] },
      { title: "Table", key: "⌥⌘T" },
      { title: "Convert to Text", disabled: true },
      {
        title: "Font",
        children: [
          { title: "Show Fonts", key: "⌘T" },
          { title: "Bold", key: "⌘B", action: "bold" },
          { title: "Italic", key: "⌘I", action: "italic" },
          { title: "Underline", key: "⌘U", action: "underline" },
          { title: "Strikethrough", action: "strike" },
          { title: "Highlight", key: "⇧⌘E", action: "highlight" },
          { title: "Bigger", key: "⌘+", action: "bigger" },
          { title: "Smaller", key: "⌘-", action: "smaller" },
          {
            title: "Baseline",
            children: [{ title: "Use Default" }, { title: "Superscript" }, { title: "Subscript" }],
          },
          { title: "Show Colors", key: "⇧⌘C" },
          { title: "Copy Style", key: "⌥⌘C" },
          { title: "Paste Style", key: "⌥⌘V" },
          { title: "Remove Style", action: "reset" },
        ],
      },
      {
        title: "Text",
        children: [
          { title: "Align Left", key: "⌘{", action: "align:left" },
          { title: "Center", key: "⌘|", action: "align:center" },
          { title: "Justify", action: "align:justify" },
          { title: "Align Right", key: "⌘}", action: "align:right" },
          {
            title: "Writing Direction",
            children: [
              { title: "Natural" },
              { title: "Left to Right" },
              { title: "Right to Left", action: "align:right" },
            ],
          },
        ],
      },
      {
        title: "Indentation",
        children: [
          { title: "Increase", key: "⌘]", action: "indent:1" },
          { title: "Decrease", key: "⌘[", action: "indent:-1" },
        ],
      },
    ],
  },
  {
    title: "View",
    children: [
      { title: "as List", checked: true },
      { title: "as Gallery" },
      { title: "Show Folders" },
      { title: "Hide Note Count" },
      { title: "Attachment View", children: items("Small", "Large") },
      { title: "Show Highlights" },
      { title: "Actual Size", key: "⌘0", action: "size:body" },
      { title: "Zoom In", key: "⇧⌘>", action: "bigger" },
      { title: "Zoom Out", key: "⇧⌘<", action: "smaller" },
      { title: "Show Tab Bar" },
      { title: "Enter Full Screen", key: "🌐F" },
    ],
  },
  {
    title: "Window",
    children: [
      { title: "Minimize", key: "⌘M" },
      { title: "Zoom" },
      { title: "Fill", key: "⌃F" },
      { title: "Center", key: "⌃C" },
      { title: "Move & Resize", children: items("Left", "Right", "Top", "Bottom", "Quarters", "Return to Previous Size") },
      { title: "Keep on Top" },
      { title: "Bring All to Front" },
      { title: "Here's to the crazy ones." },
    ],
  },
  {
    title: "Help",
    children: [{ title: "Search" }, { title: "Notes Help" }, { title: "Keyboard Shortcuts" }],
  },
];

export const scripts: MenuNode[] = [
  { title: "Writing Direction", action: "align:left" },
  { title: "Writing Direction - Left to Right", action: "align:left" },
  { title: "Writing Direction - Right to Left", action: "align:right" },
];
