# Prello

a trello clone built with react and tailwind. nothing fancy, just a kanban board that works.

## tech stack

- react (jsx, no typescript)
- tailwind css v4
- vite

no other libaries used. everything is vanilla.

## features

heres whats currently in there:

**board stuff**
- multiple boards, you can switch between them from the header
- editable board title, just click on it
- board backgrounds, theres a few presets you can pick from
- export the whole thing as json, import it back later
- everything saves to localstorage so refreshing dosent lose your data

**lists**
- add, edit, delete lists
- duplicate a list with all its cards
- collapse/expand lists if you dont want to see them
- sort cards inside a list by priority, due date, title or when they were created
- drag and drop to reorder lists
- colored accent bar on top of each list

**cards**
- add, edit, delete cards
- drag and drop cards between lists (theres a drop indicator showing where itll go)
- card labels with colors
- priority levels - low, medium, high, urgent (shows as a colored dot)
- due dates with color coding (red if overdue, yellow if its today/tommorow)
- cover colors on cards
- checklists with progress bar
- descriptions with basic markdown support (bold, italic, code, links)
- duplicate cards
- archive cards instead of deleting, you can restore them later
- activity log tracking when card was created, edited or moved

**other stuff**
- dark mode / light mode toggle
- search bar that filters cards across all lists
- filter bar with chips for labels, priority, and due date status
- undo/redo (ctrl+z, ctrl+y) with like 40 steps of history
- keyboard shortcut: press f to toggle filters
- confetti when you move a card to the "Done" list lol
- empty state message when a list has no cards

## how to run

```
npm install
npm run dev
```

thats it. opens on localhost:5173

## notes

- no backend, everything is client side only
- data persists in localstorage, clearing browser data will delete everthing
- the drag and drop is native html5, no drag n drop library
- icons are all inline svgs, no icon library either
