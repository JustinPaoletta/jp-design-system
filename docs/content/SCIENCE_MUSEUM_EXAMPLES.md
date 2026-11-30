# Science museum examples

Storybook and Showcase use Riverbend Science Museum. The museum, its staff, and the Discovery Day data are fictional.

Discovery Day is October 19, 2026. The museum is open from 10 a.m. to 6 p.m. Eastern time.

## Use the same setting

| Area        | Activity              | Educator    |
| ----------- | --------------------- | ----------- |
| Planetarium | Saturn and its rings  | Maya Chen   |
| River Lab   | Build a river bend    | Samira Reed |
| Light Lab   | Split a beam of light | Eli Torres  |

Use short action labels such as "Save visit notes" or "Refresh programs". Give visitor and staff examples the same program names.

Use the [sample data](../../libs/ui/src/lib/primitives/science-museum.example.ts) for the schedule, room checks, collection, activity, and illustrations. The assistant uses this data locally. It has no connection to an AI service.

The large table repeats the collection to show scrolling with 10,000 rows. The attendance chart shows 470 gallery check-ins and 314 lab check-ins. The schedule has nine programs and two sessions that reach capacity.

## Use the illustrations

Use the [illustration record](../../apps/showcase/public/example-illustrations/README.md) to find artwork. Use a visible illustration label and meaningful alternative text. Show the staff name as the accessible name of an avatar.

The [Game 6 record](BASEBALL_EXAMPLES.md) documents the previous example set.
