# Example illustrations

## Riverbend Science Museum

These images illustrate the fictional science museum in Storybook and Showcase.

- [Planetarium](science-museum/planetarium.webp)
- [River Lab](science-museum/river-lab.webp)
- [Maya Chen](science-museum/maya-chen.webp)
- [Samira Reed](science-museum/samira-reed.webp)
- [Eli Torres](science-museum/eli-torres.webp)

The [museum source record](science-museum/sources.json) contains the prompts and file hashes.

## Game 6 archive

These images illustrated the earlier 2026 ALCS Game 6 examples.
They are original AI-generated illustrations, not photographs or exact reconstructions.
Their compositions, player appearances and stadium details are interpretations.
The [example content guide](../../../../docs/content/BASEBALL_EXAMPLES.md) identifies the sources for game facts.

### Images

| File                                                  | Subject                               | Use                                          |
| ----------------------------------------------------- | ------------------------------------- | -------------------------------------------- |
| [pennant-night.webp](game-six/pennant-night.webp)     | Rays teammates celebrate the pennant. | Card, carousel, media and showcase examples. |
| [final-out.webp](game-six/final-out.webp)             | Liam Hicks catches the final out.     | Carousel example.                            |
| [freddy-peralta.webp](game-six/freddy-peralta.webp)   | Freddy Peralta portrait.              | Avatar, avatar group and carousel examples.  |
| [yandy-diaz.webp](game-six/yandy-diaz.webp)           | Yandy Díaz portrait.                  | Avatar group example.                        |
| [junior-caminero.webp](game-six/junior-caminero.webp) | Junior Caminero portrait.             | Avatar group example.                        |

### Source record

OpenAI image generation produced the five images from text on October 22, 2026.
The three player portraits were revised on October 23, 2026, with the original generated illustrations as inputs.
Official MLB player profiles informed the facial descriptions.
No photograph was supplied as an input image.
The [source record](game-six/sources.json) contains each prompt, generation date and SHA-256 file hash.
It also contains hashes for the original PNG outputs.
The repository stores WebP copies at the original image dimensions.

The earlier Avatar story "Player Portraits" showed all three portraits beside their small, medium and large avatar crops.
Check facial features, expressions and silhouettes together when you change these assets.

Keep the illustration label in visible captions and describe each image in its alternative text.
Avatar examples use a visible group caption with each player's accessible name.
Use the shared image record in `libs/ui/src/lib/primitives/game-six.example.ts`.
Do not describe these images as actual game photographs or official team artwork.

The record documents how the images were made.
It does not establish exclusive copyright or team endorsement.
