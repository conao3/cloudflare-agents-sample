# scheduler

A `SchedulerAgent` that schedules calls to its own `fire()` method.

- `this.schedule(seconds, ...)`: run once after a delay.
- `this.schedule(date, ...)`: run once at a date.
- `this.schedule("* * * * *", ...)`: run on a cron expression (UTC).
- `this.scheduleEvery(seconds, ...)`: run at a fixed interval.
- `this.listSchedules()` and `this.cancelSchedule(id)`: list and cancel pending schedules.

`add()` checks each request before it schedules anything: a delay is above 0 seconds, an interval is at least 1 second, and a date must be valid.

Each run appends to the agent's state, so the run list on the demo page updates live. Schedules live in the agent's SQLite and survive restarts; the agent sleeps between runs and is woken by an alarm.

Try it in the [live demo](https://s.conao3.com/tools/cloudflare-agents/samples/scheduler/).
