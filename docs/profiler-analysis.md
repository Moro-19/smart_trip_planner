Profiler analysis (520 activities, 9 day columns)

I profiled the app with the seed dataset loaded. Every column holds more than 30 cards, so virtualization is active in all of them. The slowest of the 25 recorded commits took 28.7 ms to render, plus 1.3 ms of passive effects. It was triggered by a state update in TripProvider, which re-rendered App, Header and ItineraryBoard.

The flame graph shows the optimizations working. Only one DayColumn re-rendered in that commit, and the rest are hatched, meaning React skipped them. This comes from the custom React.memo comparison on DayColumn, which only re-renders a column when its own activities or props change. Inside each column, virtualization mounts only the visible cards plus a small overscan, so a column with 200 activities renders about a dozen cards instead of 200.

The remaining cost sits in TripProvider (3.6 ms) and App (3.7 ms). They re-render on every state change because they recompute totals over all days and activities. Header also re-renders because the budget bar depends on those totals, which is expected.

Further improvements would be splitting the context into state and actions so components that only call actions skip updates, and debouncing the search input. Most other commits in the recording were much shorter than this one.